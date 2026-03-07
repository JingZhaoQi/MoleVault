use crate::mole::executor;

#[tauri::command]
pub async fn analyze_disk(app: tauri::AppHandle, path: String) -> Result<serde_json::Value, String> {
    let output = executor::execute_sidecar(&app, "analyze-go", &[&path, "-json"]).await?;
    serde_json::from_str(&output).map_err(|e| format!("Failed to parse analyze JSON: {}", e))
}
