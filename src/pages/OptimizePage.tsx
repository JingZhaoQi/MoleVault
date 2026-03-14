import { useEffect } from "react";
import { motion } from "motion/react";
import { Zap, ShieldCheck, Cpu, Loader2 } from "lucide-react";
import { useOptimizeStore } from "@/stores/optimizeStore";
import { useLang } from "@/App";
import { pageVariants, pageTransition } from "@/lib/motion";

const OPT_NAME_KEY: Record<string, string> = {
  dns_cache: "optDnsCache",
  spotlight: "optSpotlight",
  memory_pressure: "optMemoryPressure",
  disk_usage: "optDiskSpace",
  login_items: "optLoginItems",
  time_machine: "optTimeMachine",
};

const OPT_DESC_KEY: Record<string, string> = {
  dns_cache: "optDnsCacheDesc",
  spotlight: "optSpotlightDesc",
  memory_pressure: "optMemoryPressureDesc",
  disk_usage: "optDiskSpaceDesc",
  login_items: "optLoginItemsDesc",
  time_machine: "optTimeMachineDesc",
};

export function OptimizePage() {
  const { t } = useLang();
  const { result, loading, fixing, error, skippedItems, check, fix, toggleSkip } = useOptimizeStore();
  const tr = t as Record<string, string>;

  useEffect(() => {
    if (!result && !loading) check();
  }, []);

  const fixableItems = result
    ? result.items.filter(item => item.status !== "ok" && !skippedItems.has(item.id))
    : [];

  if (loading) {
    return (
      <motion.div {...pageVariants} transition={pageTransition} className="flex flex-col items-center justify-center py-32 h-full">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}>
          <Loader2 className="w-8 h-8 text-primary" />
        </motion.div>
        <p className="mt-3 text-sm text-muted-foreground">{t.scanning}</p>
      </motion.div>
    );
  }

  if (fixing) {
    return (
      <motion.div {...pageVariants} transition={pageTransition} className="flex flex-col items-center justify-center py-32 h-full">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}>
          <Loader2 className="w-8 h-8 text-chart-3" />
        </motion.div>
        <p className="mt-3 text-sm text-muted-foreground">{t.optimizing}</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      {...pageVariants}
      transition={pageTransition}
      className="flex flex-col gap-5 h-full"
    >
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{t.systemOptimization}</h2>
          <p className="text-muted-foreground mt-1 text-sm">{t.boostPerformance}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={check} className="px-5 py-2.5 rounded-full border border-border bg-card text-foreground font-medium hover:bg-surface-hover transition-colors duration-150 text-sm">{t.checkAgain}</button>
          {fixableItems.length > 0 && (
            <button onClick={fix} className="flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-all duration-150 shadow-sm text-sm">
              <Zap className="w-3.5 h-3.5" />
              {t.optimizeNow}
            </button>
          )}
        </div>
      </div>

      {error && <div className="rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">{error}</div>}

      {result && (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {result.items.map((item, i) => {
            const skipped = skippedItems.has(item.id);
            const active = item.status === "ok" || !skipped;
            const itemName = tr[OPT_NAME_KEY[item.id]] || item.name;
            const itemDesc = tr[OPT_DESC_KEY[item.id]] || item.description;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1], delay: i * 0.06 }}
                onClick={item.status !== "ok" ? () => toggleSkip(item.id) : undefined}
                className={`p-4 rounded-xl border transition-all duration-150 ${item.status !== "ok" ? "cursor-pointer" : ""} flex flex-col gap-3 ${
                  active
                    ? "bg-card border-border/60 hover:border-border"
                    : "bg-surface border-border/40 opacity-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors duration-150 ${
                    active ? "bg-primary/10 text-primary" : "bg-surface text-muted-foreground"
                  }`}>
                    {item.status === "ok" ? <ShieldCheck className="w-5 h-5 text-chart-3" /> :
                      item.status === "warning" ? <Zap className="w-5 h-5" /> :
                        <Cpu className="w-5 h-5" />}
                  </div>
                  {item.status !== "ok" && (
                    <div className={`w-10 h-5 rounded-full p-0.5 transition-colors duration-150 ${!skipped ? "bg-primary" : "bg-border"}`}>
                      <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-150 ${!skipped ? "translate-x-5" : "translate-x-0"}`} />
                    </div>
                  )}
                  {item.status === "ok" && (
                    <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-chart-3/10 text-chart-3">OK</span>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">{itemName}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{itemDesc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
