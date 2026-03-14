mod commands;
mod mole;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_os::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            commands::status::get_status,
            commands::analyze::analyze_disk,
            commands::clean::preview_clean,
            commands::clean::run_clean,
            commands::optimize::preview_optimize,
            commands::optimize::run_optimize,
            commands::uninstall::list_apps,
            commands::uninstall::get_app_details,
            commands::uninstall::get_app_icon,
            commands::uninstall::uninstall_app,
            commands::purge::scan_artifacts,
            commands::purge::purge_artifacts,
            commands::installer::scan_installers,
            commands::installer::delete_installers,
            commands::utils::empty_trash,
            commands::utils::flush_dns,
            commands::utils::open_in_finder,
            commands::process::list_processes,
            commands::process::kill_process,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
