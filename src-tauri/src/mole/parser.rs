use serde::Serialize;

#[derive(Serialize, Clone)]
pub struct CleanResult {
    pub categories: Vec<CleanCategory>,
    pub total_size: u64,
    pub total_items: u32,
}

#[derive(Serialize, Clone)]
pub struct CleanCategory {
    pub name: String,
    pub size: u64,
    pub items: Vec<CleanItem>,
}

#[derive(Serialize, Clone)]
pub struct CleanItem {
    pub path: String,
    pub size: u64,
    pub description: String,
}

#[derive(Serialize, Clone)]
pub struct OptimizeResult {
    pub items: Vec<OptimizeItem>,
    pub summary: String,
}

#[derive(Serialize, Clone)]
pub struct OptimizeItem {
    pub id: String,
    pub name: String,
    pub description: String,
    pub status: String,
    pub is_safe: bool,
}

#[derive(Serialize, Clone)]
pub struct PurgeResult {
    pub projects: Vec<PurgeProject>,
    pub total_size: u64,
}

#[derive(Serialize, Clone)]
pub struct PurgeProject {
    pub name: String,
    pub path: String,
    pub artifact_type: String,
    pub size: u64,
}

#[derive(Serialize, Clone)]
pub struct InstallerResult {
    pub files: Vec<InstallerFile>,
    pub total_size: u64,
}

#[derive(Serialize, Clone)]
pub struct InstallerFile {
    pub name: String,
    pub path: String,
    pub size: u64,
    pub file_type: String,
}

#[derive(Serialize, Clone)]
pub struct UninstallApp {
    pub name: String,
    pub path: String,
    pub size: u64,
    pub version: String,
    pub icon: String,
    pub remnants: Vec<AppRemnant>,
}

#[derive(Serialize, Clone)]
pub struct AppRemnant {
    pub path: String,
    pub size: u64,
    pub category: String,
}

/// Parse clean.sh --dry-run output into structured data.
/// Output format: sections like "Cleaning: Category Name\n  Found: X GB\n  ..."
pub fn parse_clean_output(text: &str) -> CleanResult {
    let mut categories = Vec::new();
    let mut current_name = String::new();
    let mut current_size: u64 = 0;

    for line in text.lines() {
        let trimmed = line.trim();
        if let Some(name) = trimmed.strip_prefix("Cleaning: ") {
            if !current_name.is_empty() {
                categories.push(CleanCategory {
                    name: current_name.clone(),
                    size: current_size,
                    items: Vec::new(),
                });
            }
            current_name = name.to_string();
            current_size = 0;
        } else if let Some(size_str) = trimmed.strip_prefix("Found: ") {
            current_size = parse_human_size(size_str);
        }
    }

    if !current_name.is_empty() {
        categories.push(CleanCategory {
            name: current_name,
            size: current_size,
            items: Vec::new(),
        });
    }

    let total_size = categories.iter().map(|c| c.size).sum();
    let total_items = categories.len() as u32;

    CleanResult {
        categories,
        total_size,
        total_items,
    }
}

/// Parse optimize.sh output into structured data.
pub fn parse_optimize_output(text: &str) -> OptimizeResult {
    let mut items = Vec::new();
    let mut summary = String::new();

    for line in text.lines() {
        let trimmed = line.trim();
        if trimmed.starts_with("✓") || trimmed.starts_with("[OK]") {
            items.push(OptimizeItem {
                id: format!("item_{}", items.len()),
                name: trimmed.trim_start_matches(['✓', ' ', '[', 'O', 'K', ']']).to_string(),
                description: String::new(),
                status: "ok".to_string(),
                is_safe: true,
            });
        } else if trimmed.starts_with("✗") || trimmed.starts_with("[WARN]") {
            items.push(OptimizeItem {
                id: format!("item_{}", items.len()),
                name: trimmed.trim_start_matches(['✗', ' ', '[', 'W', 'A', 'R', 'N', ']']).to_string(),
                description: String::new(),
                status: "warning".to_string(),
                is_safe: true,
            });
        } else if trimmed.contains("Complete") {
            summary = trimmed.to_string();
        }
    }

    OptimizeResult { items, summary }
}

/// Parse human-readable size string (e.g., "2.3 GB") into bytes.
fn parse_human_size(s: &str) -> u64 {
    let s = s.trim();
    let parts: Vec<&str> = s.split_whitespace().collect();
    if parts.len() < 2 {
        return 0;
    }

    let num: f64 = parts[0].parse().unwrap_or(0.0);
    let multiplier = match parts[1].to_uppercase().as_str() {
        "B" => 1u64,
        "KB" => 1024,
        "MB" => 1024 * 1024,
        "GB" => 1024 * 1024 * 1024,
        "TB" => 1024 * 1024 * 1024 * 1024,
        _ => 1,
    };

    (num * multiplier as f64) as u64
}
