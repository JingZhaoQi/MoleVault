use crate::mole::executor;

#[tauri::command]
pub async fn get_status(app: tauri::AppHandle) -> Result<serde_json::Value, String> {
    let output = executor::execute_sidecar(&app, "status-go", &["-json"]).await?;
    serde_json::from_str(&output).map_err(|e| format!("Failed to parse status JSON: {}", e))
}
