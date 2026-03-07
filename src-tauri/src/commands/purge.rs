use crate::mole::executor;
use crate::mole::parser::{PurgeProject, PurgeResult};
use std::fs;
use std::path::Path;

const ARTIFACT_DIRS: &[(&str, &str)] = &[
    ("node_modules", "Node.js"),
    (".venv", "Python venv"),
    ("venv", "Python venv"),
    ("target", "Rust/Cargo"),
    ("build", "Build output"),
    ("dist", "Build output"),
    (".next", "Next.js"),
    ("__pycache__", "Python cache"),
    (".gradle", "Gradle"),
];

#[tauri::command]
pub async fn scan_artifacts(_app: tauri::AppHandle) -> Result<PurgeResult, String> {
    let home = std::env::var("HOME").map_err(|e| e.to_string())?;
    let scan_roots = vec![
        format!("{}/Programs", home),
        format!("{}/Projects", home),
        format!("{}/Developer", home),
        format!("{}/Code", home),
    ];

    let mut projects = Vec::new();

    for root in &scan_roots {
        let root_path = Path::new(root);
        if root_path.exists() {
            scan_dir(root_path, &mut projects, 0, 3);
        }
    }

    let total_size = projects.iter().map(|p| p.size).sum();
    Ok(PurgeResult {
        projects,
        total_size,
    })
}

#[tauri::command]
pub async fn purge_artifacts(app: tauri::AppHandle, paths: Vec<String>) -> Result<String, String> {
    let args: Vec<&str> = paths.iter().map(|s| s.as_str()).collect();
    executor::execute_script(&app, "scripts/bin/purge.sh", &args).await
}

fn scan_dir(dir: &Path, results: &mut Vec<PurgeProject>, depth: u32, max_depth: u32) {
    if depth > max_depth {
        return;
    }

    let entries = match fs::read_dir(dir) {
        Ok(e) => e,
        Err(_) => return,
    };

    for entry in entries.flatten() {
        let path = entry.path();
        if !path.is_dir() {
            continue;
        }

        let name = entry.file_name().to_string_lossy().to_string();

        // Check if this dir is a known artifact
        if let Some((_, artifact_type)) = ARTIFACT_DIRS.iter().find(|(n, _)| *n == name) {
            let size = dir_size_quick(&path, 0, 2);
            if size > 1024 * 1024 {
                // Only report > 1MB
                results.push(PurgeProject {
                    name: dir
                        .file_name()
                        .and_then(|s| s.to_str())
                        .unwrap_or("unknown")
                        .to_string(),
                    path: path.to_string_lossy().to_string(),
                    artifact_type: artifact_type.to_string(),
                    size,
                });
            }
        } else if !name.starts_with('.') {
            scan_dir(&path, results, depth + 1, max_depth);
        }
    }
}

fn dir_size_quick(path: &Path, depth: u32, max_depth: u32) -> u64 {
    if depth > max_depth {
        return 0;
    }
    let mut total = 0u64;
    if let Ok(entries) = fs::read_dir(path) {
        for entry in entries.flatten() {
            let p = entry.path();
            if p.is_dir() {
                total += dir_size_quick(&p, depth + 1, max_depth);
            } else {
                total += p.metadata().map(|m| m.len()).unwrap_or(0);
            }
        }
    }
    total
}
