import { useState, useMemo, useEffect } from "react";
import { motion } from "motion/react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { FolderOpen, FileText, Search, ArrowLeft, RotateCcw, Loader2 } from "lucide-react";
import { useAnalyzeStore } from "@/stores/analyzeStore";
import { useLang } from "@/App";
import { formatBytes } from "@/lib/format";
import { pageVariants, pageTransition } from "@/lib/motion";

const CHART_COLORS = [
  "var(--color-chart-1)", "var(--color-chart-2)", "var(--color-chart-3)",
  "var(--color-chart-4)", "var(--color-chart-5)", "var(--color-muted-foreground)",
  "#E78A53", "#5BA3CF", "#7EC87E", "#C76DA0",
];

export function AnalyzePage() {
  const { result, pathHistory, loading, error, scan, drillDown, goUp } = useAnalyzeStore();
  const { t } = useLang();
  const [inputPath, setInputPath] = useState("~");

  useEffect(() => {
    if (!result && !loading) scan("~");
  }, []);

  const handleScan = () => {
    const path = inputPath.trim();
    if (path) scan(path);
  };

  const { chartData, usedSize, freeSize } = useMemo(() => {
    if (!result) return { chartData: [], usedSize: 0, freeSize: 0 };
    const entries = result.entries
      .slice()
      .sort((a, b) => b.size - a.size)
      .map((entry, i) => ({
        name: entry.name,
        value: entry.size,
        path: entry.path,
        isDir: entry.is_dir,
        color: CHART_COLORS[i % CHART_COLORS.length],
        isFree: false,
      }));
    const used = entries.reduce((s, e) => s + e.value, 0);
    const free = Math.max(0, result.total_size - used);
    if (free > 0) {
      entries.push({
        name: t.freeSpace,
        value: free,
        path: "",
        isDir: false,
        color: "var(--color-border)",
        isFree: true,
      });
    }
    return { chartData: entries, usedSize: used, freeSize: free };
  }, [result, t]);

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

  return (
    <motion.div
      {...pageVariants}
      transition={pageTransition}
      className="flex flex-col gap-4 h-full"
    >
      <div className="flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          {pathHistory.length > 0 && (
            <button
              onClick={goUp}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-card border border-border text-foreground font-medium hover:bg-surface-hover transition-colors duration-150 text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              {t.back}
            </button>
          )}
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">{t.diskAnalyzer}</h2>
            <p className="text-muted-foreground mt-1 text-sm">{t.visualizeSpace}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text" value={inputPath} onChange={e => setInputPath(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleScan()}
              className="w-44 pl-9 pr-3 py-2.5 bg-card border border-border rounded-xl text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-all duration-150"
            />
          </div>
          <button onClick={handleScan} className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium hover:opacity-90 transition-all duration-150 text-sm">
            <RotateCcw className="w-4 h-4" />
            {t.scanAgain}
          </button>
        </div>
      </div>

      {error && <div className="rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">{error}</div>}

      {result && (
        <div className="flex-1 grid grid-cols-[1fr_260px] gap-4 min-h-0">
          {/* Donut chart */}
          <div className="relative bg-card border border-border/60 rounded-xl p-5 flex flex-col items-center justify-center overflow-visible min-w-0">
            <div className="absolute top-5 left-5 z-10">
              <div className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">{t.totalCapacity}</div>
              <div className="text-lg font-bold text-foreground tracking-tight mt-0.5">{formatBytes(result.total_size)}</div>
            </div>

            <div className="w-full h-full min-h-[300px] relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData} cx="50%" cy="50%"
                    innerRadius="55%" outerRadius="90%"
                    paddingAngle={1} dataKey="value"
                    stroke="none" cornerRadius={4}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    wrapperStyle={{ zIndex: 100 }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-card border border-border p-3 rounded-xl shadow-lg" style={{ zIndex: 100 }}>
                            <p className="text-foreground font-medium text-sm">{payload[0].name}</p>
                            <p className="text-muted-foreground font-mono text-xs mt-1">{formatBytes(payload[0].value as number)}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <div className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">{t.usedSpace}</div>
                <div className="text-2xl font-bold text-foreground tracking-tight mt-1">{formatBytes(usedSize)}</div>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="flex flex-col gap-3 overflow-y-auto pr-1">
            <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1 shrink-0">{t.categories}</h3>
            {chartData.filter(d => !d.isFree).map((item, i) => (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1], delay: i * 0.04 }}
                onClick={() => item.isDir && drillDown(item.path)}
                className={`flex items-center gap-3 p-3 rounded-xl bg-card border border-border/60 hover:border-border transition-colors duration-150 shrink-0 ${item.isDir ? "cursor-pointer" : ""}`}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 bg-surface"
                  style={{ color: item.color }}
                >
                  {item.isDir ? <FolderOpen className="w-4.5 h-4.5" /> : <FileText className="w-4.5 h-4.5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-foreground truncate text-sm">{item.name}</div>
                  <div className="w-full h-1 bg-border/60 rounded-full mt-1.5 overflow-hidden">
                    <div className="h-full rounded-full" style={{ backgroundColor: item.color, width: `${Math.max((item.value / result.total_size) * 100, 1)}%` }} />
                  </div>
                </div>
                <div className="text-xs font-mono text-muted-foreground shrink-0">{formatBytes(item.value)}</div>
              </motion.div>
            ))}

            {freeSize > 0 && (
              <div className="mt-auto p-3 rounded-xl bg-card border border-border/60 border-dashed flex items-center justify-between shrink-0">
                <span className="text-muted-foreground font-medium text-sm">{t.freeSpace}</span>
                <span className="font-mono text-chart-3 font-bold text-sm">{formatBytes(freeSize)}</span>
              </div>
            )}

            <div className="p-2.5 rounded-xl bg-card border border-border/60 text-center shrink-0">
              <span className="text-xs text-muted-foreground">{t.files}: <span className="font-mono font-semibold text-foreground">{result.total_files.toLocaleString()}</span></span>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
