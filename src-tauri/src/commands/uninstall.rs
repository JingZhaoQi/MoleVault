use crate::mole::executor;
use crate::mole::parser::{UninstallApp, AppRemnant};
use std::fs;
use std::path::Path;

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

            let size = dir_size(&path).unwrap_or(0);

            apps.push(UninstallApp {
                name,
                path: path.to_string_lossy().to_string(),
                size,
                version: String::new(),
                remnants: find_remnants(&path),
            });
        }
    }

    apps.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
    Ok(apps)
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
