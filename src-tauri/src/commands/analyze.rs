use crate::mole::executor;

#[tauri::command]
pub async fn analyze_disk(app: tauri::AppHandle, path: String) -> Result<serde_json::Value, String> {
    // Expand ~ to $HOME since Go's filepath.Abs doesn't handle tilde
    let expanded = if path.starts_with('~') {
        let home = std::env::var("HOME")
            .map_err(|_| "HOME environment variable not set".to_string())?;
        path.replacen('~', &home, 1)
    } else {
        path
    };
    let output = executor::execute_sidecar(&app, "analyze-go", &["-json", &expanded]).await?;
    serde_json::from_str(&output).map_err(|e| format!("Failed to parse analyze JSON: {}", e))
}
