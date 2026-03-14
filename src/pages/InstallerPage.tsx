import { useState, useMemo, useEffect } from "react";
import { motion } from "motion/react";
import { Download, Search, Loader2, CheckCircle2, Circle } from "lucide-react";
import { useInstallerStore } from "@/stores/installerStore";
import { useLang } from "@/App";
import { formatBytes } from "@/lib/format";
import { pageVariants, pageTransition } from "@/lib/motion";

export function InstallerPage() {
  const { t } = useLang();
  const { files, selectedPaths, loading, deleting, error, scan, remove, togglePath, selectAll, deselectAll } = useInstallerStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (files.length === 0 && !loading) scan();
  }, []);

  const filtered = useMemo(
    () => files.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase())),
    [files, searchQuery],
  );

  const selectedSize = files.filter(f => selectedPaths.has(f.path)).reduce((sum, f) => sum + f.size, 0);

  const handleDelete = () => {
    setConfirming(false);
    remove();
  };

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

  if (deleting) {
    return (
      <motion.div {...pageVariants} transition={pageTransition} className="flex flex-col items-center justify-center py-32 h-full">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}>
          <Loader2 className="w-8 h-8 text-chart-2" />
        </motion.div>
        <p className="mt-4 text-sm text-muted-foreground">{t.deleting}</p>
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
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{t.installerCleanup}</h2>
          <p className="text-muted-foreground mt-1 text-sm">{t.installerDesc}</p>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder={t.searchInstallers}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-56 pl-10 pr-4 py-2.5 bg-card border border-border rounded-xl text-foreground text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-all duration-150"
          />
        </div>
      </div>

      {error && <div className="rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">{error}</div>}

      <div className="flex items-center gap-2 shrink-0">
        <button onClick={scan} className="px-4 py-2 rounded-lg border border-border bg-card text-sm font-medium hover:bg-surface-hover transition-colors duration-150">{t.scanAgain}</button>
        <button onClick={selectAll} className="px-4 py-2 rounded-lg border border-border bg-card text-sm font-medium hover:bg-surface-hover transition-colors duration-150">{t.selectAll}</button>
        <button onClick={deselectAll} className="px-4 py-2 rounded-lg border border-border bg-card text-sm font-medium hover:bg-surface-hover transition-colors duration-150">{t.deselectAll}</button>
      </div>

      {filtered.length === 0 && !error ? (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground text-sm">{t.noInstallers}</p>
        </div>
      ) : (
        <div className="flex-1 bg-card border border-border/60 rounded-xl overflow-hidden flex flex-col min-h-0">
          <div className="grid grid-cols-[3fr_1fr_1fr_auto] gap-4 px-4 py-3 border-b border-border/60 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider bg-surface shrink-0">
            <div>{t.name}</div>
            <div>{t.size}</div>
            <div>{t.fileType}</div>
            <div className="w-10"></div>
          </div>

          <div className="flex-1 overflow-y-auto p-1.5">
            {filtered.map((file, i) => {
              const selected = selectedPaths.has(file.path);
              return (
                <motion.div
                  key={file.path}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.25, delay: Math.min(i * 0.02, 0.5) }}
                  onClick={() => togglePath(file.path)}
                  className="grid grid-cols-[3fr_1fr_1fr_auto] gap-4 px-3 py-2.5 items-center hover:bg-surface-hover rounded-lg transition-colors duration-150 group cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-chart-5/10 flex items-center justify-center shrink-0">
                      <Download className="w-4.5 h-4.5 text-chart-5" />
                    </div>
                    <span className="font-medium text-foreground truncate text-sm">{file.name}</span>
                  </div>
                  <div className="text-sm font-mono text-muted-foreground">{formatBytes(file.size)}</div>
                  <div className="text-sm text-muted-foreground">{file.file_type}</div>
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0">
                    {selected
                      ? <CheckCircle2 className="w-5 h-5 text-primary" />
                      : <Circle className="w-5 h-5 text-border group-hover:text-muted-foreground transition-colors duration-150" />
                    }
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {selectedPaths.size > 0 && !confirming && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border/60 rounded-xl p-5 flex items-center justify-between shrink-0"
        >
          <div className="text-sm text-muted-foreground">
            {selectedPaths.size} {t.files} &mdash; <span className="font-mono font-bold text-foreground">{formatBytes(selectedSize)}</span>
          </div>
          <button onClick={() => setConfirming(true)} className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-colors duration-150 shadow-sm">{t.deleteSelected}</button>
        </motion.div>
      )}

      {confirming && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-destructive/20 rounded-xl p-5 shrink-0"
        >
          <p className="mb-3 text-sm font-medium text-destructive">{t.cleanConfirmMsg}</p>
          <ul className="mb-4 space-y-1">
            {files.filter(f => selectedPaths.has(f.path)).map(f => (
              <li key={f.path} className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{f.name}</span>
                <span className="font-mono text-xs">{formatBytes(f.size)}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-end gap-3">
            <button onClick={() => setConfirming(false)} className="px-5 py-2 rounded-full border border-border text-sm font-medium hover:bg-surface-hover transition-colors duration-150">{t.cancel}</button>
            <button onClick={handleDelete} className="px-5 py-2 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-colors duration-150">{t.confirm}</button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
