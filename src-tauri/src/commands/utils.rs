use std::process::Command;

#[tauri::command]
pub async fn empty_trash() -> Result<String, String> {
    // First check trash item count to avoid Finder error -128 on empty trash
    let script = r#"tell application "Finder"
    set itemCount to count of items of trash
    if itemCount is 0 then
        return "empty"
    else
        empty trash
        return "ok:" & itemCount
    end if
end tell"#;
    let output = Command::new("osascript")
        .arg("-e")
        .arg(script)
        .output()
        .map_err(|e| format!("Failed to run osascript: {}", e))?;

    if output.status.success() {
        let result = String::from_utf8_lossy(&output.stdout).trim().to_string();
        if result == "empty" {
            Ok("Trash is already empty".to_string())
        } else {
            let count = result.strip_prefix("ok:").unwrap_or("?");
            Ok(format!("Emptied {} items from trash", count))
        }
    } else {
        let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();
        if stderr.contains("-128") {
            Ok("Trash is already empty".to_string())
        } else {
            Err(format!("Failed to empty trash: {}", stderr))
        }
    }
}

#[tauri::command]
pub async fn flush_dns() -> Result<String, String> {
    let output = Command::new("dscacheutil")
        .arg("-flushcache")
        .output()
        .map_err(|e| e.to_string())?;

    if output.status.success() {
        Ok("DNS cache flushed".to_string())
    } else {
        Err(String::from_utf8_lossy(&output.stderr).to_string())
    }
}

#[tauri::command]
pub async fn open_in_finder(path: String) -> Result<(), String> {
    Command::new("open")
        .arg(&path)
        .spawn()
        .map_err(|e| e.to_string())?;
    Ok(())
}
