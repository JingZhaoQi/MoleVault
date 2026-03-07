use crate::mole::{executor, parser};

#[tauri::command]
pub async fn preview_clean(app: tauri::AppHandle) -> Result<parser::CleanResult, String> {
    let output = executor::execute_script(&app, "scripts/bin/clean.sh", &["--dry-run"]).await?;
    Ok(parser::parse_clean_output(&output))
}

#[tauri::command]
pub async fn run_clean(app: tauri::AppHandle) -> Result<parser::CleanResult, String> {
    let output = executor::execute_script(&app, "scripts/bin/clean.sh", &[]).await?;
    Ok(parser::parse_clean_output(&output))
}
