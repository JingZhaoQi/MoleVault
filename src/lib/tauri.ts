import { invoke } from "@tauri-apps/api/core";
import type {
  MetricsSnapshot,
  AnalyzeResult,
  CleanResult,
  OptimizeResult,
  UninstallApp,
  PurgeProject,
  InstallerFile,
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
    run: () => invoke<CleanResult>("run_clean"),
  },
  optimize: {
    preview: () => invoke<OptimizeResult>("preview_optimize"),
    run: () => invoke<OptimizeResult>("run_optimize"),
  },
  uninstall: {
    list: () => invoke<UninstallApp[]>("list_apps"),
    remove: (appName: string) => invoke<string>("uninstall_app", { appName }),
  },
  purge: {
    scan: () => invoke<PurgeProject[]>("scan_artifacts"),
    remove: (paths: string[]) => invoke<string>("purge_artifacts", { paths }),
  },
  installer: {
    scan: () => invoke<InstallerFile[]>("scan_installers"),
    remove: (paths: string[]) =>
      invoke<string>("delete_installers", { paths }),
  },
};
