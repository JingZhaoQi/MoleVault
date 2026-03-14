use serde::Serialize;
use std::process::Command;

#[derive(Serialize, Clone)]
pub struct ProcessEntry {
    pub pid: u32,
    pub ppid: u32,
    pub user: String,
    pub cpu: f64,
    pub mem: f64,
    pub rss: u64, // KB
    pub name: String,
}

#[tauri::command]
pub async fn list_processes() -> Result<Vec<ProcessEntry>, String> {
    let output = Command::new("ps")
        .args(&["-eo", "pid,ppid,user,%cpu,%mem,rss,comm"])
        .output()
        .map_err(|e| format!("Failed to run ps: {}", e))?;

    if !output.status.success() {
        return Err("ps command failed".to_string());
    }

    let stdout = String::from_utf8_lossy(&output.stdout);
    let mut processes = Vec::new();

    for line in stdout.lines().skip(1) {
        let parts: Vec<&str> = line.split_whitespace().collect();
        if parts.len() < 7 {
            continue;
        }

        let pid = parts[0].parse::<u32>().unwrap_or(0);
        let ppid = parts[1].parse::<u32>().unwrap_or(0);
        let user = parts[2].to_string();
        let cpu = parts[3].parse::<f64>().unwrap_or(0.0);
        let mem = parts[4].parse::<f64>().unwrap_or(0.0);
        let rss = parts[5].parse::<u64>().unwrap_or(0);
        // comm can contain spaces (paths), join the rest
        let name = parts[6..].join(" ");
        // Get just the binary name from the path
        let short_name = name.rsplit('/').next().unwrap_or(&name).to_string();

        processes.push(ProcessEntry {
            pid,
            ppid,
            user,
            cpu,
            mem,
            rss,
            name: short_name,
        });
    }

    // Sort by CPU usage descending
    processes.sort_by(|a, b| b.cpu.partial_cmp(&a.cpu).unwrap_or(std::cmp::Ordering::Equal));

    Ok(processes)
}

#[tauri::command]
pub async fn kill_process(pid: u32, force: bool) -> Result<String, String> {
    let signal = if force { "-9" } else { "-15" };
    let output = Command::new("kill")
        .args(&[signal, &pid.to_string()])
        .output()
        .map_err(|e| format!("Failed to kill process: {}", e))?;

    if output.status.success() {
        Ok(format!("Process {} terminated", pid))
    } else {
        let stderr = String::from_utf8_lossy(&output.stderr).to_string();
        if stderr.contains("Operation not permitted") {
            // Try with admin privileges
            let script = format!("kill {} {}", signal, pid);
            let admin_output = Command::new("osascript")
                .arg("-e")
                .arg(format!(
                    "do shell script {:?} with administrator privileges",
                    script
                ))
                .output()
                .map_err(|e| format!("Failed to run osascript: {}", e))?;

            if admin_output.status.success() {
                Ok(format!("Process {} terminated (admin)", pid))
            } else {
                let admin_err = String::from_utf8_lossy(&admin_output.stderr).to_string();
                if admin_err.contains("-128") {
                    Err("User cancelled".to_string())
                } else {
                    Err(format!("Failed to kill process: {}", admin_err))
                }
            }
        } else {
            Err(format!("Failed to kill process: {}", stderr))
        }
    }
}
