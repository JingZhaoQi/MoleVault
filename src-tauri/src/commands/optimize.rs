use crate::mole::{executor, parser};
use std::process::Command;

/// Check if DNS cache might be stale
fn check_dns_status() -> &'static str {
    // DNS cache is always clearable, recommend it
    "warning"
}

/// Check if Spotlight is indexing
fn check_spotlight_status() -> &'static str {
    let output = Command::new("mdutil")
        .args(["-s", "/"])
        .output();
    match output {
        Ok(o) => {
            let stdout = String::from_utf8_lossy(&o.stdout);
            if stdout.contains("Indexing enabled") {
                "ok"
            } else {
                "warning"
            }
        }
        _ => "ok",
    }
}

/// Check if Time Machine has local snapshots
fn check_time_machine_status() -> &'static str {
    let output = Command::new("tmutil")
        .arg("listlocalsnapshots")
        .arg("/")
        .output();
    match output {
        Ok(o) => {
            let stdout = String::from_utf8_lossy(&o.stdout);
            let snapshot_count = stdout.lines().filter(|l| l.contains("com.apple.TimeMachine")).count();
            if snapshot_count > 3 {
                "warning"
            } else {
                "ok"
            }
        }
        _ => "ok",
    }
}

/// Check memory pressure
fn check_memory_pressure() -> &'static str {
    let output = Command::new("sysctl")
        .arg("kern.memorystatus_vm_pressure_level")
        .output();
    match output {
        Ok(o) => {
            let stdout = String::from_utf8_lossy(&o.stdout);
            if stdout.contains(": 1") || stdout.contains(": 2") || stdout.contains(": 4") {
                "warning"
            } else {
                "ok"
            }
        }
        _ => "ok",
    }
}

/// Check login items count
fn check_login_items() -> &'static str {
    let home = std::env::var("HOME").unwrap_or_default();
    let launch_agents = format!("{}/Library/LaunchAgents", home);
    if let Ok(entries) = std::fs::read_dir(&launch_agents) {
        let count = entries.flatten().count();
        if count > 10 {
            "warning"
        } else {
            "ok"
        }
    } else {
        "ok"
    }
}

/// Check disk usage
fn check_disk_usage() -> &'static str {
    let output = Command::new("df")
        .args(["-h", "/"])
        .output();
    match output {
        Ok(o) => {
            let stdout = String::from_utf8_lossy(&o.stdout);
            // Parse the capacity percentage from df output
            for line in stdout.lines().skip(1) {
                let parts: Vec<&str> = line.split_whitespace().collect();
                if parts.len() >= 5 {
                    let pct = parts[4].trim_end_matches('%').parse::<u32>().unwrap_or(0);
                    if pct > 90 {
                        return "critical";
                    } else if pct > 75 {
                        return "warning";
                    }
                }
            }
            "ok"
        }
        _ => "ok",
    }
}

/// Generate optimization items by performing actual system checks
fn generate_optimize_items() -> parser::OptimizeResult {
    let items = vec![
        parser::OptimizeItem {
            id: "dns_cache".to_string(),
            name: "DNS Cache".to_string(),
            description: "Flush DNS cache to resolve network issues and speed up browsing".to_string(),
            status: check_dns_status().to_string(),
            is_safe: true,
        },
        parser::OptimizeItem {
            id: "spotlight".to_string(),
            name: "Spotlight Index".to_string(),
            description: "Rebuild Spotlight index to fix search issues".to_string(),
            status: check_spotlight_status().to_string(),
            is_safe: true,
        },
        parser::OptimizeItem {
            id: "memory_pressure".to_string(),
            name: "Memory Pressure".to_string(),
            description: "Check and optimize memory usage for better performance".to_string(),
            status: check_memory_pressure().to_string(),
            is_safe: true,
        },
        parser::OptimizeItem {
            id: "disk_usage".to_string(),
            name: "Disk Space".to_string(),
            description: "Monitor disk usage and recommend cleanup if needed".to_string(),
            status: check_disk_usage().to_string(),
            is_safe: true,
        },
        parser::OptimizeItem {
            id: "login_items".to_string(),
            name: "Login Items".to_string(),
            description: "Review startup items that may slow down boot time".to_string(),
            status: check_login_items().to_string(),
            is_safe: true,
        },
        parser::OptimizeItem {
            id: "time_machine".to_string(),
            name: "Time Machine Snapshots".to_string(),
            description: "Clean up old local snapshots to free disk space".to_string(),
            status: check_time_machine_status().to_string(),
            is_safe: true,
        },
    ];

    let summary = format!("{} items checked", items.len());
    parser::OptimizeResult { items, summary }
}

#[tauri::command]
pub async fn preview_optimize(_app: tauri::AppHandle) -> Result<parser::OptimizeResult, String> {
    Ok(generate_optimize_items())
}

#[tauri::command]
pub async fn run_optimize(app: tauri::AppHandle) -> Result<parser::OptimizeResult, String> {
    let _ = executor::execute_script(&app, "scripts/bin/optimize.sh", &[]).await;
    // After running optimization, re-check system status
    Ok(generate_optimize_items())
}
