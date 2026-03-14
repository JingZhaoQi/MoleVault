import { motion } from "motion/react";
import { CheckCircle2, Circle, Sparkles, Trash2, FolderArchive, FileText, Clock, Globe, Package, Loader2, RotateCcw } from "lucide-react";
import { useState, useEffect } from "react";
import { useCleanStore } from "@/stores/cleanStore";
import { useLang } from "@/App";
import { formatBytes } from "@/lib/format";
import { api } from "@/lib/tauri";
import { pageVariants, pageTransition } from "@/lib/motion";
import type { CleanCategory } from "@/lib/types";

const categoryIcons: Record<string, typeof Trash2> = {
  Caches: FolderArchive,
  Logs: FileText,
  "Temporary Files": Clock,
  "Package Manager": Package,
  Localization: Globe,
};

export function CleanPage() {
  const { preview, cleanResult, loading, cleaning, error, selectedCategories, scan, clean, toggleCategory } = useCleanStore();
  const { t } = useLang();
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!preview && !cleanResult && !loading) scan();
  }, []);

  const selectedSize = preview
    ? preview.categories.filter(c => selectedCategories.has(c.name)).reduce((sum, c) => sum + c.size, 0)
    : 0;

  const handleClean = () => {
    setConfirming(false);
    clean();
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

  if (cleaning) {
    return (
      <motion.div {...pageVariants} transition={pageTransition} className="flex flex-col items-center justify-center py-32 h-full">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}>
          <Loader2 className="w-8 h-8 text-chart-3" />
        </motion.div>
        <p className="mt-4 text-sm text-muted-foreground">{t.cleaning}</p>
      </motion.div>
    );
  }

  if (cleanResult) {
    return (
      <motion.div {...pageVariants} transition={pageTransition} className="flex flex-col items-center justify-center py-32 h-full">
        <div className="w-14 h-14 rounded-2xl bg-chart-3/15 flex items-center justify-center mb-4">
          <Sparkles className="w-7 h-7 text-chart-3" />
        </div>
        <p className="text-base font-semibold text-foreground">{t.cleanComplete}</p>
        <p className="text-sm text-muted-foreground mt-1.5">
          {t.recovered} <span className="font-mono font-bold text-chart-3">{formatBytes(cleanResult.total_size)}</span>
          {" \u2014 "}{cleanResult.total_items} {t.files}
        </p>
        <button onClick={scan} className="mt-5 flex items-center gap-2 px-6 py-2.5 rounded-full bg-card border border-border text-foreground text-sm font-semibold hover:bg-surface-hover transition-colors duration-150">
          <RotateCcw className="w-4 h-4" />
          {t.scanAgain}
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div
      {...pageVariants}
      transition={pageTransition}
      className="flex flex-col gap-5 h-full"
    >
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{t.deepClean}</h2>
          <p className="text-muted-foreground mt-1 text-sm">{t.safelyRemove}</p>
        </div>
        <button
          onClick={scan}
          className="flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-150 bg-primary text-primary-foreground hover:opacity-90 shadow-sm"
        >
          <Sparkles className="w-4 h-4" />
          {preview ? t.scanAgain : t.startScan}
        </button>
      </div>

      {error && <div className="rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">{error}</div>}

      {preview && (
        <>
          <div className="grid grid-cols-2 gap-3">
            {preview.categories.map((category, i) => (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1], delay: i * 0.06 }}
              >
                <CleanCategoryCard
                  category={category}
                  selected={selectedCategories.has(category.name)}
                  onToggle={() => toggleCategory(category.name)}
                />
              </motion.div>
            ))}
          </div>

          {selectedCategories.size > 0 && !confirming && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-auto bg-card border border-border/60 rounded-xl p-5 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-chart-3/12 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-chart-3" />
                </div>
                <div>
                  <div className="text-[11px] text-muted-foreground font-medium uppercase tracking-widest">{t.totalSelected}</div>
                  <div className="text-2xl font-bold text-foreground tracking-tight mt-0.5">{formatBytes(selectedSize)}</div>
                </div>
              </div>
              <button onClick={() => setConfirming(true)} className="px-7 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-colors duration-150 shadow-sm">
                {t.cleanSelected}
              </button>
            </motion.div>
          )}

          {confirming && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-auto bg-card border border-destructive/20 rounded-xl p-5"
            >
              <p className="mb-3 text-sm font-medium text-destructive">{t.cleanConfirmMsg}</p>
              <ul className="mb-4 space-y-1.5">
                {preview.categories.filter(c => selectedCategories.has(c.name)).map(c => (
                  <li key={c.name} className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{c.name}</span>
                    <span className="font-mono text-xs">{formatBytes(c.size)}</span>
                  </li>
                ))}
              </ul>
              <div className="flex items-center justify-end gap-3">
                <button onClick={() => setConfirming(false)} className="px-5 py-2 rounded-full border border-border text-sm font-medium hover:bg-surface-hover transition-colors duration-150">{t.cancel}</button>
                <button onClick={handleClean} className="px-5 py-2 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-colors duration-150">{t.confirm}</button>
              </div>
            </motion.div>
          )}
        </>
      )}
    </motion.div>
  );
}

function CleanCategoryCard({ category, selected, onToggle }: { category: CleanCategory; selected: boolean; onToggle: () => void }) {
  const { t } = useLang();
  const Icon = categoryIcons[category.name] || Trash2;

  const handleOpenInFinder = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (category.items.length > 0) {
      const firstPath = category.items[0].path;
      const parentDir = firstPath.substring(0, firstPath.lastIndexOf("/"));
      api.utils.openInFinder(parentDir || firstPath);
    }
  };

  return (
    <div
      className={`relative p-4 rounded-xl border transition-all duration-150 overflow-hidden group flex flex-col gap-3 ${
        selected
          ? "bg-card border-primary/25 shadow-sm"
          : "bg-card border-border/60 hover:border-border"
      }`}
    >
      <div className="flex items-start justify-between relative z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={handleOpenInFinder}
            title="Open in Finder"
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors duration-150 cursor-pointer hover:ring-2 hover:ring-primary/30 ${
              selected ? "bg-primary/10 text-primary" : "bg-surface text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="w-4.5 h-4.5" />
          </button>
          <div>
            <h3 className="text-sm font-semibold text-foreground">{category.name}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {category.items.length} {t.files}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <button onClick={onToggle} className="cursor-pointer hover:scale-110 transition-transform duration-150">
            {selected ? (
              <CheckCircle2 className="w-5 h-5 text-primary" />
            ) : (
              <Circle className="w-5 h-5 text-border group-hover:text-muted-foreground transition-colors duration-150" />
            )}
          </button>
          <span className={`text-xs font-mono font-semibold ${selected ? "text-primary" : "text-muted-foreground"}`}>
            {formatBytes(category.size)}
          </span>
        </div>
      </div>

      {selected && (
        <div className="absolute inset-0 bg-gradient-to-br from-primary/4 to-chart-3/4 pointer-events-none" />
      )}
    </div>
  );
}
