use crate::mole::parser::{InstallerFile, InstallerResult};
use std::fs;
use std::path::Path;

const INSTALLER_EXTENSIONS: &[&str] = &["dmg", "pkg", "iso", "app.zip", "exe"];

#[tauri::command]
pub async fn scan_installers(_app: tauri::AppHandle) -> Result<InstallerResult, String> {
    let home = std::env::var("HOME").map_err(|e| e.to_string())?;
    let scan_dirs = vec![
        format!("{}/Downloads", home),
        format!("{}/Desktop", home),
        format!("{}/Library/Caches/Homebrew/downloads", home),
        format!("{}/Library/Mobile Documents/com~apple~CloudDocs", home),
        format!("{}/Library/Containers/com.apple.mail/Data/Library/Mail Downloads", home),
    ];

    let mut files = Vec::new();

    for dir in &scan_dirs {
        let dir_path = Path::new(dir);
        if !dir_path.exists() {
            continue;
        }
        if let Ok(entries) = fs::read_dir(dir_path) {
            for entry in entries.flatten() {
                let path = entry.path();
                if !path.is_file() {
                    continue;
                }
                let name = path.file_name().and_then(|s| s.to_str()).unwrap_or("").to_string();
                let ext = path.extension().and_then(|s| s.to_str()).unwrap_or("").to_lowercase();

                if INSTALLER_EXTENSIONS.contains(&ext.as_str()) || name.ends_with(".app.zip") {
                    let size = path.metadata().map(|m| m.len()).unwrap_or(0);
                    files.push(InstallerFile {
                        name: name.clone(),
                        path: path.to_string_lossy().to_string(),
                        size,
                        file_type: ext.to_uppercase(),
                    });
                }
            }
        }
    }

    files.sort_by(|a, b| b.size.cmp(&a.size));
    let total_size = files.iter().map(|f| f.size).sum();

    Ok(InstallerResult { files, total_size })
}

#[tauri::command]
pub async fn delete_installers(_app: tauri::AppHandle, paths: Vec<String>) -> Result<String, String> {
    let mut deleted = 0;
    let mut errors = Vec::new();

    for path_str in &paths {
        let path = Path::new(path_str);
        if path.exists() {
            if let Err(e) = fs::remove_file(path) {
                errors.push(format!("{}: {}", path_str, e));
            } else {
                deleted += 1;
            }
        }
    }

    if errors.is_empty() {
        Ok(format!("Deleted {} installer files", deleted))
    } else {
        Err(format!(
            "Deleted {} files, {} errors: {}",
            deleted,
            errors.len(),
            errors.join("; ")
        ))
    }
}
