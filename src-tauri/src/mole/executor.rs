use tauri::AppHandle;
use tauri::Manager;
use tauri_plugin_shell::ShellExt;

/// Execute a sidecar Go binary (status-go, analyze-go) with arguments.
pub async fn execute_sidecar(
    app: &AppHandle,
    name: &str,
    args: &[&str],
) -> Result<String, String> {
    let sidecar = app
        .shell()
        .sidecar(name)
        .map_err(|e| format!("Failed to create sidecar '{}': {}", name, e))?
        .args(args);

    let output = sidecar
        .output()
        .await
        .map_err(|e| format!("Failed to execute sidecar '{}': {}", name, e))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("Sidecar '{}' failed: {}", name, stderr));
    }

    String::from_utf8(output.stdout)
        .map_err(|e| format!("Invalid UTF-8 output from '{}': {}", name, e))
}

/// Execute a bundled shell script with arguments.
pub async fn execute_script(
    app: &AppHandle,
    script: &str,
    args: &[&str],
) -> Result<String, String> {
    // Resolve the script path from bundled resources
    let resource_path = app
        .path()
        .resource_dir()
        .map_err(|e| format!("Failed to get resource dir: {}", e))?
        .join(script);

    let script_path = resource_path.to_string_lossy().to_string();

    let cmd = app
        .shell()
        .command("bash")
        .args(&[&script_path])
        .args(args)
        .env("TERM", "dumb")
        .env(
            "SCRIPT_DIR",
            resource_path
                .parent()
                .and_then(|p| p.parent())
                .map(|p| p.to_string_lossy().to_string())
                .unwrap_or_default(),
        );

    let output = cmd
        .output()
        .await
        .map_err(|e| format!("Failed to execute script '{}': {}", script, e))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        // Don't fail on non-zero exit for scripts that may return warnings
        if stderr.contains("error") || stderr.contains("Error") {
            return Err(format!("Script '{}' failed: {}", script, stderr));
        }
    }

    String::from_utf8(output.stdout)
        .map_err(|e| format!("Invalid UTF-8 output from '{}': {}", script, e))
}
