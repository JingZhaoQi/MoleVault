use crate::mole::parser;
use std::fs;
use std::path::Path;

/// Recursively calculate total size of a path
pub fn path_size(path: &Path) -> u64 {
    if path.is_file() || path.is_symlink() {
        return path.metadata().map(|m| m.len()).unwrap_or(0);
    }
    let mut total = 0u64;
    if let Ok(entries) = fs::read_dir(path) {
        for entry in entries.flatten() {
            let p = entry.path();
            if p.is_dir() {
                total += path_size(&p);
            } else {
                total += p.metadata().map(|m| m.len()).unwrap_or(0);
            }
        }
    }
    total
}

const MIN_ITEM_SIZE: u64 = 1_048_576; // 1 MB — skip tiny items not worth the risk

/// Scan a directory and return its top-level entries as CleanItems
fn scan_dir_items(dir: &str, max_items: usize) -> (Vec<parser::CleanItem>, u64) {
    let path = Path::new(dir);
    if !path.is_dir() {
        return (Vec::new(), 0);
    }

    let mut items = Vec::new();
    let mut total_size = 0u64;

    if let Ok(entries) = fs::read_dir(path) {
        for entry in entries.flatten() {
            let p = entry.path();
            let size = path_size(&p);
            if size < MIN_ITEM_SIZE {
                continue; // Skip items under 1MB
            }
            total_size += size;

            if items.len() < max_items {
                let name = p.file_name()
                    .and_then(|n| n.to_str())
                    .unwrap_or("unknown")
                    .to_string();
                items.push(parser::CleanItem {
                    path: p.to_string_lossy().to_string(),
                    size,
                    description: name,
                });
            }
        }
    }

    // Sort by size descending, keep top items
    items.sort_by(|a, b| b.size.cmp(&a.size));
    (items, total_size)
}

/// Directly scan known macOS cleanup directories
fn scan_clean_categories() -> parser::CleanResult {
    let home = std::env::var("HOME").unwrap_or_default();
    let mut categories = Vec::new();

    // 1. User Caches
    let caches_dir = format!("{}/Library/Caches", home);
    let (items, size) = scan_dir_items(&caches_dir, 50);
    if size > 0 {
        categories.push(parser::CleanCategory {
            name: "Caches".to_string(),
            size,
            items,
        });
    }

    // 2. Logs
    let logs_dir = format!("{}/Library/Logs", home);
    let (items, size) = scan_dir_items(&logs_dir, 50);
    if size > 0 {
        categories.push(parser::CleanCategory {
            name: "Logs".to_string(),
            size,
            items,
        });
    }

    // 3. Temporary Files
    let tmp_size = {
        let mut total = 0u64;
        let mut items = Vec::new();
        // Check TMPDIR
        if let Ok(tmpdir) = std::env::var("TMPDIR") {
            let (tmp_items, s) = scan_dir_items(&tmpdir, 20);
            total += s;
            items.extend(tmp_items);
        }
        // Check /tmp
        let (tmp_items, s) = scan_dir_items("/tmp", 20);
        total += s;
        items.extend(tmp_items);
        items.sort_by(|a, b| b.size.cmp(&a.size));
        items.truncate(50);
        (items, total)
    };
    if tmp_size.1 > 0 {
        categories.push(parser::CleanCategory {
            name: "Temporary Files".to_string(),
            size: tmp_size.1,
            items: tmp_size.0,
        });
    }

    // 4. Application Support Caches — REMOVED
    // This scan was too dangerous: deleting caches from ~/Library/Application Support
    // can break applications (e.g. ClashVerge stores important state in its Cache dir).
    // Only ~/Library/Caches is the macOS-designated safe-to-delete cache location.

    // 5. Homebrew Cache
    let brew_cache = format!("{}/Library/Caches/Homebrew", home);
    if Path::new(&brew_cache).is_dir() {
        let (items, size) = scan_dir_items(&brew_cache, 30);
        if size > 0 {
            categories.push(parser::CleanCategory {
                name: "Package Manager".to_string(),
                size,
                items,
            });
        }
    }

    let total_size = categories.iter().map(|c| c.size).sum();
    let total_items: u32 = categories.iter().map(|c| c.items.len() as u32).sum();

    parser::CleanResult {
        categories,
        total_size,
        total_items,
    }
}

#[tauri::command]
pub async fn preview_clean(_app: tauri::AppHandle) -> Result<parser::CleanResult, String> {
    // Scan directories directly for reliable structured data
    Ok(scan_clean_categories())
}

/// Allowed parent directories for cleanup — prevent deleting arbitrary paths
fn is_safe_clean_path(path: &Path) -> bool {
    let home = std::env::var("HOME").unwrap_or_default();
    let safe_prefixes = [
        format!("{}/Library/Caches", home),
        format!("{}/Library/Logs", home),
        format!("{}/Library/Application Support", home),
        std::env::var("TMPDIR").unwrap_or_else(|_| "/tmp".to_string()),
        "/tmp".to_string(),
    ];
    let path_str = path.to_string_lossy();
    safe_prefixes.iter().any(|prefix| path_str.starts_with(prefix))
}

#[tauri::command]
pub async fn run_clean(_app: tauri::AppHandle, paths: Vec<String>) -> Result<parser::CleanResult, String> {
    let mut deleted_size = 0u64;
    let mut deleted_count = 0u32;
    let mut errors = Vec::new();

    for p in &paths {
        let path = Path::new(p);
        if !path.exists() {
            continue;
        }
        if !is_safe_clean_path(path) {
            errors.push(format!("Skipped unsafe path: {}", p));
            continue;
        }
        let size = path_size(path);
        let result = if path.is_dir() {
            fs::remove_dir_all(path)
        } else {
            fs::remove_file(path)
        };
        match result {
            Ok(_) => {
                deleted_size += size;
                deleted_count += 1;
            }
            Err(e) => {
                errors.push(format!("{}: {}", p, e));
            }
        }
    }

    Ok(parser::CleanResult {
        categories: Vec::new(),
        total_size: deleted_size,
        total_items: deleted_count,
    })
}
