import { invoke } from "@tauri-apps/api/core";
import type {
  MetricsSnapshot,
  AnalyzeResult,
  CleanResult,
  OptimizeResult,
  UninstallApp,
  PurgeProject,
  InstallerResult,
} from "./types";

export const api = {
  status: {
    get: () => invoke<MetricsSnapshot>("get_status"),
  },
  analyze: {
    scan: (path: string) => invoke<AnalyzeResult>("analyze_disk", { path }),
  },
  clean: {
    preview: () => invoke<CleanResult>("preview_clean"),
    run: (paths: string[]) => invoke<CleanResult>("run_clean", { paths }),
  },
  optimize: {
    preview: () => invoke<OptimizeResult>("preview_optimize"),
    run: () => invoke<OptimizeResult>("run_optimize"),
  },
  uninstall: {
    list: () => invoke<UninstallApp[]>("list_apps"),
    details: (appPath: string) => invoke<UninstallApp>("get_app_details", { appPath }),
    icon: (appPath: string) => invoke<string>("get_app_icon", { appPath }),
    remove: (appName: string) => invoke<string>("uninstall_app", { appName }),
  },
  purge: {
    scan: () => invoke<PurgeProject[]>("scan_artifacts"),
    remove: (paths: string[]) => invoke<string>("purge_artifacts", { paths }),
  },
  installer: {
    scan: () => invoke<InstallerResult>("scan_installers"),
    remove: (paths: string[]) =>
      invoke<string>("delete_installers", { paths }),
  },
  process: {
    list: () => invoke<import("./types").ProcessEntry[]>("list_processes"),
    kill: (pid: number, force: boolean) => invoke<string>("kill_process", { pid, force }),
  },
  utils: {
    emptyTrash: () => invoke<string>("empty_trash"),
    flushDns: () => invoke<string>("flush_dns"),
    openInFinder: (path: string) => invoke<void>("open_in_finder", { path }),
  },
};
