import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Trash2, AlertCircle, Loader2, RotateCcw, ArrowUp, ArrowDown, AlertTriangle } from "lucide-react";
import { useLang } from "@/App";
import { useUninstallStore } from "@/stores/uninstallStore";
import { formatBytes } from "@/lib/format";
import { api } from "@/lib/tauri";
import { pageVariants, pageTransition } from "@/lib/motion";

function AppIcon({ appPath, appName }: { appPath: string; appName: string }) {
  const [icon, setIcon] = useState<string>("");
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    api.uninstall.icon(appPath).then(b64 => {
      if (b64) setIcon(b64);
    }).catch(() => {});
  }, [appPath]);

  if (icon) {
    return <img src={`data:image/png;base64,${icon}`} alt={appName} className="w-full h-full object-cover" />;
  }
  return <>{appName.slice(0, 2)}</>;
}

export function UninstallPage() {
  const { t } = useLang();
  const {
    apps, loading, uninstalling, error, selectedApp,
    searchQuery, sortBy, sortOrder, loadApps, uninstall, setSearch, toggleSort,
  } = useUninstallStore();
  const [confirmApp, setConfirmApp] = useState<string | null>(null);

  useEffect(() => {
    if (apps.length === 0 && !loading) loadApps();
  }, []);

  const filteredApps = apps
    .filter(a => a.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      const dir = sortOrder === "asc" ? 1 : -1;
      if (sortBy === "size") return (a.size - b.size) * dir;
      return a.name.localeCompare(b.name) * dir;
    });

  if (loading) {
    return (
      <motion.div {...pageVariants} transition={pageTransition} className="flex flex-col items-center justify-center py-32 h-full">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}>
          <Loader2 className="w-8 h-8 text-primary" />
        </motion.div>
        <p className="mt-4 text-sm text-muted-foreground">{t.scanning}</p>
      </motion.div>
    );
  }

  if (uninstalling) {
    return (
      <motion.div {...pageVariants} transition={pageTransition} className="flex flex-col items-center justify-center py-32 h-full">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}>
          <Loader2 className="w-8 h-8 text-destructive" />
        </motion.div>
        <p className="mt-4 text-sm text-muted-foreground">{t.uninstall} {selectedApp?.name}...</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      {...pageVariants}
      transition={pageTransition}
      className="flex flex-col gap-4 h-full"
    >
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{t.smartUninstaller}</h2>
          <p className="text-muted-foreground mt-1 text-sm">{t.completelyRemove}</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={loadApps} className="p-2.5 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors duration-150">
            <RotateCcw className="w-4 h-4" />
          </button>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder={t.searchApps}
              value={searchQuery}
              onChange={e => setSearch(e.target.value)}
              className="w-56 pl-10 pr-4 py-2.5 bg-card border border-border rounded-xl text-foreground text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-all duration-150"
            />
          </div>
        </div>
      </div>

      {error && <div className="rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">{error}</div>}

      <div className="flex-1 bg-card border border-border/60 rounded-xl overflow-hidden flex flex-col min-h-0">
        <div className="grid grid-cols-[3fr_1fr_1fr_auto] gap-4 px-4 py-3 border-b border-border/60 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider bg-surface shrink-0">
          <button onClick={() => toggleSort("name")} className="flex items-center gap-1 hover:text-foreground transition-colors duration-150 text-left">
            {t.application}
            {sortBy === "name" && (sortOrder === "asc" ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}
          </button>
          <button onClick={() => toggleSort("size")} className="flex items-center gap-1 hover:text-foreground transition-colors duration-150 text-left">
            {t.size}
            {sortBy === "size" && (sortOrder === "asc" ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}
          </button>
          <div>{t.version}</div>
          <div className="w-10"></div>
        </div>

        <div className="flex-1 overflow-y-auto p-1.5">
          {filteredApps.map((app, i) => (
            <motion.div
              key={app.path}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25, delay: Math.min(i * 0.02, 0.5) }}
              className="grid grid-cols-[3fr_1fr_1fr_auto] gap-4 px-3 py-2.5 items-center hover:bg-surface-hover rounded-lg transition-colors duration-150 group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center font-bold text-foreground text-sm shrink-0 overflow-hidden border border-border/40">
                  <AppIcon appPath={app.path} appName={app.name} />
                </div>
                <span className="font-medium text-foreground truncate">{app.name}</span>
              </div>
              <div className="text-sm font-mono text-muted-foreground">{formatBytes(app.size)}</div>
              <div className="text-sm text-muted-foreground">{app.version || "\u2014"}</div>
              <button
                onClick={(e) => { e.stopPropagation(); setConfirmApp(app.name); }}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-muted-foreground/40 hover:text-destructive hover:bg-destructive/10 transition-colors duration-150 shrink-0"
              >
                <Trash2 className="w-4.5 h-4.5" />
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 p-4 rounded-xl bg-chart-3/8 border border-chart-3/15 text-chart-3 shrink-0">
        <AlertCircle className="w-4.5 h-4.5 shrink-0" />
        <p className="text-sm">{t.uninstallWarning}</p>
      </div>

      {/* Confirmation Dialog */}
      <AnimatePresence>
        {confirmApp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
            onClick={() => setConfirmApp(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.2, ease: [0.25, 1, 0.5, 1] }}
              onClick={e => e.stopPropagation()}
              className="bg-card border border-border rounded-2xl p-6 shadow-xl max-w-sm w-full mx-4"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-destructive" />
                </div>
                <h3 className="text-lg font-bold text-foreground">{t.uninstallConfirmTitle}</h3>
              </div>
              <p className="text-sm text-foreground mb-1">
                {t.uninstallConfirmMsg} <span className="font-semibold">{confirmApp}</span>？
              </p>
              <p className="text-xs text-muted-foreground mb-5">{t.uninstallConfirmNote}</p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setConfirmApp(null)}
                  className="px-5 py-2.5 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-surface-hover transition-colors duration-150"
                >
                  {t.cancel}
                </button>
                <button
                  onClick={() => { uninstall(confirmApp); setConfirmApp(null); }}
                  className="px-5 py-2.5 rounded-xl bg-destructive text-destructive-foreground text-sm font-medium hover:opacity-90 transition-colors duration-150"
                >
                  {t.uninstall}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
