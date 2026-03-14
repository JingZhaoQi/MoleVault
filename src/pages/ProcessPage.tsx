import { useEffect, useMemo } from "react";
import { motion } from "motion/react";
import { RefreshCw, Search, X, ChevronUp, ChevronDown } from "lucide-react";
import { useLang } from "@/App";
import { useProcessStore } from "@/stores/processStore";
import { formatBytes, formatPercent } from "@/lib/format";
import { pageVariants, pageTransition } from "@/lib/motion";

export function ProcessPage() {
  const { t, lang } = useLang();
  const { processes, loading, killing, error, search, sortBy, sortOrder, refresh, kill, setSearch, toggleSort } = useProcessStore();

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 3000);
    return () => clearInterval(interval);
  }, [refresh]);

  const filtered = useMemo(() => {
    let list = processes;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q) || String(p.pid).includes(q));
    }
    // Sort
    list = [...list].sort((a, b) => {
      let cmp = 0;
      switch (sortBy) {
        case "cpu": cmp = a.cpu - b.cpu; break;
        case "mem": cmp = a.mem - b.mem; break;
        case "name": cmp = a.name.localeCompare(b.name); break;
        case "pid": cmp = a.pid - b.pid; break;
      }
      return sortOrder === "desc" ? -cmp : cmp;
    });
    return list;
  }, [processes, search, sortBy, sortOrder]);

  const SortIcon = ({ field }: { field: typeof sortBy }) => {
    if (sortBy !== field) return null;
    return sortOrder === "desc"
      ? <ChevronDown className="w-3 h-3 inline ml-0.5" />
      : <ChevronUp className="w-3 h-3 inline ml-0.5" />;
  };

  return (
    <motion.div {...pageVariants} transition={pageTransition} className="flex flex-col gap-4 h-full">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{t.processManager}</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {t.processDesc} · {processes.length} {t.processes}
          </p>
        </div>
        <button
          onClick={refresh}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          {t.scanAgain}
        </button>
      </div>

      {/* Search */}
      <div className="relative shrink-0">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.searchProcess}
          className="w-full pl-9 pr-4 py-2 rounded-xl bg-card border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
        />
      </div>

      {error && (
        <div className="text-sm text-destructive bg-destructive/10 px-4 py-2 rounded-xl">{error}</div>
      )}

      {/* Process Table */}
      <div className="flex-1 min-h-0 bg-card border border-border/60 rounded-xl overflow-hidden">
        <div className="overflow-auto h-full">
          <table className="w-full text-xs table-fixed">
            <colgroup>
              <col style={{ width: "30%" }} />
              <col style={{ width: "12%" }} />
              <col style={{ width: "14%" }} />
              <col style={{ width: "14%" }} />
              <col style={{ width: "14%" }} />
              <col style={{ width: "16%" }} />
            </colgroup>
            <thead className="sticky top-0 bg-card z-10 border-b border-border/60">
              <tr className="text-muted-foreground">
                <th className="text-left font-medium py-2.5 pl-4 cursor-pointer hover:text-foreground transition-colors" onClick={() => toggleSort("name")}>
                  {t.processName}<SortIcon field="name" />
                </th>
                <th className="text-right font-medium py-2.5 pr-3 cursor-pointer hover:text-foreground transition-colors" onClick={() => toggleSort("pid")}>
                  PID<SortIcon field="pid" />
                </th>
                <th className="text-right font-medium py-2.5 pr-3 cursor-pointer hover:text-foreground transition-colors" onClick={() => toggleSort("cpu")}>
                  CPU<SortIcon field="cpu" />
                </th>
                <th className="text-right font-medium py-2.5 pr-3 cursor-pointer hover:text-foreground transition-colors" onClick={() => toggleSort("mem")}>
                  {t.memory}<SortIcon field="mem" />
                </th>
                <th className="text-right font-medium py-2.5 pr-3">RSS</th>
                <th className="text-center font-medium py-2.5"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((proc) => (
                <tr
                  key={proc.pid}
                  className="border-b border-border/20 last:border-0 hover:bg-surface-hover group transition-colors"
                >
                  <td className="py-1.5 pl-4 text-foreground font-medium truncate" title={proc.name}>
                    {proc.name}
                  </td>
                  <td className="py-1.5 pr-3 text-right text-muted-foreground tabular-nums">{proc.pid}</td>
                  <td className={`py-1.5 pr-3 text-right font-medium tabular-nums ${
                    proc.cpu > 50 ? "text-destructive" : proc.cpu > 20 ? "text-chart-3" : "text-muted-foreground"
                  }`}>
                    {formatPercent(proc.cpu)}
                  </td>
                  <td className="py-1.5 pr-3 text-right text-muted-foreground tabular-nums">{formatPercent(proc.mem)}</td>
                  <td className="py-1.5 pr-3 text-right text-muted-foreground tabular-nums">{formatBytes(proc.rss * 1024)}</td>
                  <td className="py-1.5 px-2 text-center">
                    <button
                      onClick={() => kill(proc.pid, false)}
                      disabled={killing === proc.pid}
                      className="opacity-0 group-hover:opacity-100 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-destructive/10 text-destructive hover:bg-destructive/20 transition-all disabled:opacity-50"
                    >
                      {killing === proc.pid
                        ? <RefreshCw className="w-3 h-3 animate-spin" />
                        : <><X className="w-3 h-3" />{lang === "en" ? "Kill" : "终止"}</>
                      }
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
