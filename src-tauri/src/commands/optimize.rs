use crate::mole::{executor, parser};

#[tauri::command]
pub async fn preview_optimize(app: tauri::AppHandle) -> Result<parser::OptimizeResult, String> {
    let output = executor::execute_script(&app, "scripts/bin/optimize.sh", &["--dry-run"]).await?;
    Ok(parser::parse_optimize_output(&output))
}

#[tauri::command]
pub async fn run_optimize(app: tauri::AppHandle) -> Result<parser::OptimizeResult, String> {
    let output = executor::execute_script(&app, "scripts/bin/optimize.sh", &[]).await?;
    Ok(parser::parse_optimize_output(&output))
}
