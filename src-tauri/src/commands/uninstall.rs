use crate::mole::executor;
use crate::mole::parser::{UninstallApp, AppRemnant};
use std::fs;
use std::path::Path;

/// Read CFBundleShortVersionString from an app's Info.plist
fn read_app_version(app_path: &Path) -> String {
    let plist_path = app_path.join("Contents/Info.plist");
    if !plist_path.exists() {
        return String::new();
    }
    // Use /usr/bin/defaults to read plist (handles both binary and XML plists)
    let output = std::process::Command::new("/usr/bin/defaults")
        .args(["read", &plist_path.to_string_lossy(), "CFBundleShortVersionString"])
        .output();
    match output {
        Ok(o) if o.status.success() => {
            String::from_utf8_lossy(&o.stdout).trim().to_string()
        }
        _ => String::new(),
    }
}

/// Convert an .icns file to base64-encoded PNG using sips
fn icns_to_base64(icns_path: &Path) -> String {
    let tmp_png = format!("/tmp/mole_icon_{}_{}.png", std::process::id(),
        icns_path.file_name().unwrap_or_default().to_string_lossy().replace(' ', "_"));
    let sips_result = std::process::Command::new("/usr/bin/sips")
        .args([
            "-s", "format", "png",
            "--resampleWidth", "64",
            &icns_path.to_string_lossy(),
            "--out", &tmp_png,
        ])
        .output();

    match sips_result {
        Ok(o) if o.status.success() => {
            let data = fs::read(&tmp_png).unwrap_or_default();
            let _ = fs::remove_file(&tmp_png);
            if data.is_empty() {
                return String::new();
            }
            use base64::Engine;
            base64::engine::general_purpose::STANDARD.encode(&data)
        }
        _ => {
            let _ = fs::remove_file(&tmp_png);
            String::new()
        }
    }
}

/// Read a plist key using /usr/bin/defaults
fn read_plist_key(plist_path: &Path, key: &str) -> Option<String> {
    let output = std::process::Command::new("/usr/bin/defaults")
        .args(["read", &plist_path.to_string_lossy(), key])
        .output()
        .ok()?;
    if output.status.success() {
        let val = String::from_utf8_lossy(&output.stdout).trim().to_string();
        if !val.is_empty() { Some(val) } else { None }
    } else {
        None
    }
}

/// Read app icon as base64-encoded PNG, with multiple fallbacks
fn read_app_icon_base64(app_path: &Path) -> String {
    let resources = app_path.join("Contents/Resources");
    let plist_path = app_path.join("Contents/Info.plist");

    // Strategy 1: CFBundleIconFile from Info.plist
    if plist_path.exists() {
        if let Some(mut icon_name) = read_plist_key(&plist_path, "CFBundleIconFile") {
            if !icon_name.ends_with(".icns") {
                icon_name.push_str(".icns");
            }
            let icns_path = resources.join(&icon_name);
            if icns_path.exists() {
                let result = icns_to_base64(&icns_path);
                if !result.is_empty() {
                    return result;
                }
            }
        }

        // Strategy 2: CFBundleIconName (Asset Catalog name) — try matching .icns
        if let Some(icon_name) = read_plist_key(&plist_path, "CFBundleIconName") {
            let icns_path = resources.join(format!("{}.icns", icon_name));
            if icns_path.exists() {
                let result = icns_to_base64(&icns_path);
                if !result.is_empty() {
                    return result;
                }
            }
        }
    }

    // Strategy 3: Find any .icns file in Resources/
    if resources.exists() {
        if let Ok(entries) = fs::read_dir(&resources) {
            // Prefer AppIcon.icns or app-named .icns
            let mut icns_files: Vec<_> = entries
                .flatten()
                .filter(|e| e.path().extension().and_then(|s| s.to_str()) == Some("icns"))
                .collect();
            // Sort to prefer "AppIcon" named files
            icns_files.sort_by(|a, b| {
                let a_name = a.file_name().to_string_lossy().to_lowercase();
                let b_name = b.file_name().to_string_lossy().to_lowercase();
                let a_prio = a_name.contains("appicon") || a_name.contains("app_icon");
                let b_prio = b_name.contains("appicon") || b_name.contains("app_icon");
                b_prio.cmp(&a_prio)
            });
            if let Some(entry) = icns_files.first() {
                let result = icns_to_base64(&entry.path());
                if !result.is_empty() {
                    return result;
                }
            }
        }
    }

    // Strategy 4: Use NSWorkspace API via Python/objc for Asset Catalog icons
    let py_script = "import objc,base64,sys\nobjc.loadBundle('AppKit',globals(),'/System/Library/Frameworks/AppKit.framework')\nws=NSWorkspace.sharedWorkspace()\nicon=ws.iconForFile_(sys.argv[1])\nicon.setSize_((64,64))\nrep=NSBitmapImageRep.alloc().initWithData_(icon.TIFFRepresentation())\nd=rep.representationUsingType_properties_(4,None)\nprint(base64.b64encode(bytes(d)).decode())";
    if let Ok(output) = std::process::Command::new("python3")
        .args(["-c", py_script, &app_path.to_string_lossy()])
        .output()
    {
        if output.status.success() {
            let b64 = String::from_utf8_lossy(&output.stdout).trim().to_string();
            if !b64.is_empty() {
                return b64;
            }
        }
    }

    String::new()
}

/// Fast app size using du -sk (faster than recursive Rust traversal)
fn fast_app_size(app_path: &Path) -> u64 {
    let output = std::process::Command::new("du")
        .args(["-sk", &app_path.to_string_lossy()])
        .output();
    match output {
        Ok(o) if o.status.success() => {
            let stdout = String::from_utf8_lossy(&o.stdout);
            // du -sk outputs "SIZE_KB\tPATH"
            stdout.split_whitespace()
                .next()
                .and_then(|s| s.parse::<u64>().ok())
                .map(|kb| kb * 1024) // Convert KB to bytes
                .unwrap_or(0)
        }
        _ => 0,
    }
}

#[tauri::command]
pub async fn list_apps(_app: tauri::AppHandle) -> Result<Vec<UninstallApp>, String> {
    let apps_dir = Path::new("/Applications");
    let mut apps = Vec::new();

    let entries = fs::read_dir(apps_dir)
        .map_err(|e| format!("Failed to read /Applications: {}", e))?;

    for entry in entries.flatten() {
        let path = entry.path();
        if path.extension().and_then(|s| s.to_str()) == Some("app") {
            let name = path
                .file_stem()
                .and_then(|s| s.to_str())
                .unwrap_or("Unknown")
                .to_string();

            let size = fast_app_size(&path);
            let version = read_app_version(&path);

            apps.push(UninstallApp {
                name,
                path: path.to_string_lossy().to_string(),
                size,
                version,
                icon: String::new(), // Icons loaded lazily via get_app_icon
                remnants: Vec::new(),
            });
        }
    }

    apps.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
    Ok(apps)
}

#[tauri::command]
pub async fn get_app_icon(_app: tauri::AppHandle, app_path: String) -> Result<String, String> {
    let path = Path::new(&app_path);
    Ok(read_app_icon_base64(path))
}

#[tauri::command]
pub async fn get_app_details(_app: tauri::AppHandle, app_path: String) -> Result<UninstallApp, String> {
    let path = Path::new(&app_path);
    let name = path
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("Unknown")
        .to_string();

    let size = dir_size(path).unwrap_or(0);
    let version = read_app_version(path);
    let icon = read_app_icon_base64(path);
    let remnants = find_remnants(path);

    Ok(UninstallApp {
        name,
        path: app_path,
        size,
        version,
        icon,
        remnants,
    })
}

#[tauri::command]
pub async fn uninstall_app(app: tauri::AppHandle, app_name: String) -> Result<String, String> {
    let output = executor::execute_script(
        &app,
        "scripts/bin/uninstall.sh",
        &[&app_name],
    )
    .await?;
    Ok(output)
}

fn dir_size(path: &Path) -> Result<u64, std::io::Error> {
    let mut total = 0u64;
    if path.is_file() {
        return Ok(path.metadata()?.len());
    }
    for entry in fs::read_dir(path)? {
        let entry = entry?;
        let p = entry.path();
        if p.is_dir() {
            total += dir_size(&p).unwrap_or(0);
        } else {
            total += p.metadata().map(|m| m.len()).unwrap_or(0);
        }
    }
    Ok(total)
}

fn find_remnants(app_path: &Path) -> Vec<AppRemnant> {
    let app_name = app_path
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("")
        .to_string();

    if app_name.is_empty() {
        return Vec::new();
    }

    let home = std::env::var("HOME").unwrap_or_default();
    let search_dirs = vec![
        (format!("{}/Library/Caches", home), "cache"),
        (format!("{}/Library/Preferences", home), "preference"),
        (format!("{}/Library/Application Support", home), "support"),
        (format!("{}/Library/Logs", home), "log"),
        (format!("{}/Library/LaunchAgents", home), "launch_agent"),
    ];

    let mut remnants = Vec::new();
    let app_name_lower = app_name.to_lowercase();

    for (dir, category) in search_dirs {
        if let Ok(entries) = fs::read_dir(&dir) {
            for entry in entries.flatten() {
                let name = entry.file_name().to_string_lossy().to_lowercase();
                if name.contains(&app_name_lower) {
                    let path = entry.path();
                    let size = if path.is_dir() {
                        dir_size(&path).unwrap_or(0)
                    } else {
                        path.metadata().map(|m| m.len()).unwrap_or(0)
                    };
                    remnants.push(AppRemnant {
                        path: path.to_string_lossy().to_string(),
                        size,
                        category: category.to_string(),
                    });
                }
            }
        }
    }

    remnants
}
