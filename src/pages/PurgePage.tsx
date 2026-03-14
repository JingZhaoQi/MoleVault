import { useState, useMemo, useEffect } from "react";
import { motion } from "motion/react";
import { Code2, Trash2, Search, Loader2, ArrowUp, ArrowDown } from "lucide-react";
import { usePurgeStore } from "@/stores/purgeStore";
import { useLang } from "@/App";
import { formatBytes } from "@/lib/format";
import { pageVariants, pageTransition } from "@/lib/motion";

export function PurgePage() {
  const { t } = useLang();
  const { projects, selectedPaths, loading, purging, error, scan, purge, togglePath, selectAll, deselectAll, sortBy, sortOrder, toggleSort } = usePurgeStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (projects.length === 0 && !loading) scan();
  }, []);

  const filtered = useMemo(() => {
    const list = projects.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.path.toLowerCase().includes(searchQuery.toLowerCase()));
    const dir = sortOrder === "asc" ? 1 : -1;
    return list.sort((a, b) => {
      if (sortBy === "size") return (a.size - b.size) * dir;
      return a.name.localeCompare(b.name) * dir;
    });
  }, [projects, searchQuery, sortBy, sortOrder]);

  const selectedSize = projects.filter(p => selectedPaths.has(p.path)).reduce((sum, p) => sum + p.size, 0);

  const handlePurge = () => {
    setConfirming(false);
    purge();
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

  if (purging) {
    return (
      <motion.div {...pageVariants} transition={pageTransition} className="flex flex-col items-center justify-center py-32 h-full">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}>
          <Loader2 className="w-8 h-8 text-chart-2" />
        </motion.div>
        <p className="mt-4 text-sm text-muted-foreground">{t.purging}</p>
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
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{t.projectArtifacts}</h2>
          <p className="text-muted-foreground mt-1 text-sm">{t.cleanMassive}</p>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder={t.searchArtifacts}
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

      <div className="flex-1 bg-card border border-border/60 rounded-xl overflow-hidden flex flex-col min-h-0">
        <div className="grid grid-cols-[2fr_3fr_1fr_auto] gap-4 px-4 py-3 border-b border-border/60 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider bg-surface shrink-0">
          <button onClick={() => toggleSort("name")} className="flex items-center gap-1 hover:text-foreground transition-colors duration-150 text-left">
            {t.name}
            {sortBy === "name" && (sortOrder === "asc" ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}
          </button>
          <div>{t.path}</div>
          <button onClick={() => toggleSort("size")} className="flex items-center gap-1 hover:text-foreground transition-colors duration-150 text-left">
            {t.size}
            {sortBy === "size" && (sortOrder === "asc" ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}
          </button>
          <div className="w-10"></div>
        </div>

        <div className="flex-1 overflow-y-auto p-1.5">
          {filtered.map((item, i) => (
            <motion.div
              key={item.path}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25, delay: Math.min(i * 0.02, 0.5) }}
              className="grid grid-cols-[2fr_3fr_1fr_auto] gap-4 px-3 py-2.5 items-center hover:bg-surface-hover rounded-lg transition-colors duration-150 group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <input type="checkbox" checked={selectedPaths.has(item.path)} onChange={() => togglePath(item.path)} className="h-4 w-4 shrink-0 cursor-pointer rounded accent-primary" />
                <div className="w-9 h-9 rounded-lg bg-chart-2/10 flex items-center justify-center shrink-0">
                  <Code2 className="w-4.5 h-4.5 text-chart-2" />
                </div>
                <div className="min-w-0">
                  <div className="font-medium text-foreground truncate text-sm">{item.name}</div>
                  <div className="text-xs text-muted-foreground">{item.artifact_type}</div>
                </div>
              </div>
              <div className="text-sm font-mono text-muted-foreground truncate">{item.path}</div>
              <div className="text-sm font-mono text-muted-foreground shrink-0">{formatBytes(item.size)}</div>
              <button onClick={() => togglePath(item.path)} className="w-9 h-9 rounded-lg flex items-center justify-center text-muted-foreground/40 hover:text-destructive hover:bg-destructive/10 transition-colors duration-150 shrink-0">
                <Trash2 className="w-4.5 h-4.5" />
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {selectedPaths.size > 0 && !confirming && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border/60 rounded-xl p-5 flex items-center justify-between shrink-0"
        >
          <div className="text-sm text-muted-foreground">
            {selectedPaths.size} projects &mdash; <span className="font-mono font-bold text-foreground">{formatBytes(selectedSize)}</span>
          </div>
          <button onClick={() => setConfirming(true)} className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-colors duration-150 shadow-sm">{t.purgeSelected}</button>
        </motion.div>
      )}

      {confirming && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-destructive/20 rounded-xl p-5 shrink-0"
        >
          <p className="mb-3 text-sm font-medium text-destructive">The following artifacts will be permanently deleted:</p>
          <ul className="mb-4 space-y-1">
            {projects.filter(p => selectedPaths.has(p.path)).map(p => (
              <li key={p.path} className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{p.name} <span className="text-xs">({p.artifact_type})</span></span>
                <span className="font-mono text-xs">{formatBytes(p.size)}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-end gap-3">
            <button onClick={() => setConfirming(false)} className="px-5 py-2 rounded-full border border-border text-sm font-medium hover:bg-surface-hover transition-colors duration-150">{t.cancel}</button>
            <button onClick={handlePurge} className="px-5 py-2 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-colors duration-150">{t.confirm}</button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
