import { useState } from "react";
import { motion } from "motion/react";
import { Cpu, HardDrive, MemoryStick, Trash2, Zap, Loader2, CheckCircle2, XCircle, Monitor, Battery, Wifi, Thermometer, Activity } from "lucide-react";
import { useSystemStatus } from "@/hooks/useSystemStatus";
import { useLang } from "@/App";
import { useAppStore } from "@/stores/appStore";
import { formatBytes, formatPercent, formatTemp, formatSpeed } from "@/lib/format";
import { api } from "@/lib/tauri";
import { pageVariants, pageTransition, staggerItem } from "@/lib/motion";

export function StatusPage() {
  const { status } = useSystemStatus(1000);
  const { t } = useLang();
  const setPage = useAppStore((s) => s.setPage);
  const [trashBusy, setTrashBusy] = useState(false);
  const [dnsBusy, setDnsBusy] = useState(false);
  const [trashResult, setTrashResult] = useState<{ msg: string; ok: boolean } | null>(null);
  const [dnsResult, setDnsResult] = useState<{ msg: string; ok: boolean } | null>(null);

  if (!status) {
    return (
      <motion.div {...pageVariants} transition={pageTransition} className="flex flex-col items-center justify-center py-32 h-full">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}>
          <Loader2 className="w-8 h-8 text-primary" />
        </motion.div>
        <p className="mt-4 text-sm text-muted-foreground">{t.loading}</p>
      </motion.div>
    );
  }

  const healthPct = status.health_score;
  const dashOffset = 251.2 * (1 - healthPct / 100);
  // Dynamic health ring colors: green/teal when healthy, amber when moderate, red when poor
  const healthColors = healthPct >= 70
    ? ["var(--color-chart-2)", "var(--color-chart-4)"]   // teal → sky (healthy)
    : healthPct >= 40
      ? ["var(--color-chart-3)", "var(--color-chart-3)"] // amber (moderate)
      : ["var(--color-chart-1)", "var(--color-chart-3)"]; // red → amber (poor)
  const cpuValue = formatPercent(status.cpu.usage);
  const cpuSubtitle = status.hardware.cpu_model;
  const memValue = formatBytes(status.memory.used);
  const memSubtitle = `of ${formatBytes(status.memory.total)} Used`;
  const mainDisk = status.disks[0];
  const storageValue = mainDisk ? formatBytes(mainDisk.total - mainDisk.used) : "—";
  const storageSubtitle = mainDisk ? `of ${formatBytes(mainDisk.total)} Free` : "";

  const handleEmptyTrash = async () => {
    setTrashBusy(true);
    setTrashResult(null);
    try {
      const msg = await api.utils.emptyTrash();
      setTrashResult({ msg, ok: true });
    } catch (e) {
      setTrashResult({ msg: e instanceof Error ? e.message : String(e), ok: false });
    }
    setTrashBusy(false);
  };

  const handleFlushDns = async () => {
    setDnsBusy(true);
    setDnsResult(null);
    try {
      const msg = await api.utils.flushDns();
      setDnsResult({ msg, ok: true });
    } catch (e) {
      setDnsResult({ msg: e instanceof Error ? e.message : String(e), ok: false });
    }
    setDnsBusy(false);
  };

  return (
    <motion.div
      {...pageVariants}
      transition={pageTransition}
      className="flex flex-col gap-5 h-full"
    >
      {/* Hero Section */}
      <motion.div
        {...staggerItem}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/8 via-chart-2/5 to-chart-3/4 border border-border/40 p-6 flex items-center justify-between shrink-0"
      >
        <div className="relative z-10 flex flex-col gap-2 max-w-md">
          <h2 className="text-2xl font-bold tracking-tight text-foreground leading-tight">
            {t.macRunningSmoothly}
          </h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {status.health_score_msg}
          </p>
        </div>

        {/* Health Ring */}
        <div className="relative z-10 w-36 h-36 shrink-0 rounded-full flex items-center justify-center">
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" fill="none" stroke="var(--color-border)" strokeWidth="8" opacity="0.4" />
            <circle
              cx="50" cy="50" r="40"
              fill="none"
              stroke="url(#health-gradient)"
              strokeWidth="8"
              strokeDasharray="251.2"
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="health-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={healthColors[0]} />
                <stop offset="100%" stopColor={healthColors[1]} />
              </linearGradient>
            </defs>
          </svg>
          <div className="text-center">
            <div className="text-3xl font-bold text-foreground">{healthPct}<span className="text-base text-muted-foreground">%</span></div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5 font-medium">{t.health}</div>
          </div>
        </div>
      </motion.div>

      {/* System Metrics */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: Cpu, title: t.cpuUsage, value: cpuValue, subtitle: cpuSubtitle, color: "text-chart-2", bg: "bg-chart-2/10" },
          { icon: MemoryStick, title: t.memory, value: memValue, subtitle: memSubtitle, color: "text-chart-3", bg: "bg-chart-3/10" },
          { icon: HardDrive, title: t.storage, value: storageValue, subtitle: storageSubtitle, color: "text-chart-4", bg: "bg-chart-4/10" },
        ].map((card, i) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1], delay: 0.1 + i * 0.06 }}
            className="bg-card border border-border/60 rounded-xl p-4 flex flex-col gap-3 hover:border-border transition-colors duration-150"
          >
            <div className="flex items-center justify-between">
              <div className={`w-9 h-9 rounded-lg ${card.bg} flex items-center justify-center`}>
                <card.icon className={`w-4.5 h-4.5 ${card.color}`} />
              </div>
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">{card.title}</span>
            </div>
            <div>
              <div className="text-xl font-bold text-foreground tracking-tight">{card.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5 truncate">{card.subtitle}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* System Info Bar */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1], delay: 0.28 }}
        className="flex items-center gap-0 rounded-xl bg-card/60 border border-border/40 px-1 py-2 text-xs text-muted-foreground"
      >
        {[
          { label: t.model, value: status.hardware.model },
          { label: t.macosVersion, value: status.hardware.os_version },
          { label: t.uptimeLabel, value: status.uptime },
          { label: t.processes, value: String(status.procs) },
        ].map((item, i) => (
          <div key={item.label} className={`flex-1 text-center ${i > 0 ? "border-l border-border/40" : ""}`}>
            <span className="text-muted-foreground/60">{item.label}</span>
            <span className="ml-1.5 text-foreground font-medium">{item.value}</span>
          </div>
        ))}
      </motion.div>

      {/* Detail Metrics Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* GPU Card */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1], delay: 0.34 }}
          className="bg-card border border-border/60 rounded-xl p-4 flex flex-col gap-3 hover:border-border transition-colors duration-150"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-chart-5/10 flex items-center justify-center">
              <Monitor className="w-4.5 h-4.5 text-chart-5" />
            </div>
            <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">{t.gpu}</span>
          </div>
          {status.gpu?.length > 0 ? (
            <div>
              <div className="text-sm font-bold text-foreground tracking-tight truncate">{status.gpu[0].name}</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {status.gpu[0].core_count > 0 && <span>{status.gpu[0].core_count} cores</span>}
                {status.gpu[0].note && <span className="ml-1.5">· {status.gpu[0].note}</span>}
              </div>
            </div>
          ) : (
            <div className="text-xs text-muted-foreground">{t.noGpu}</div>
          )}
        </motion.div>

        {/* Battery Card — only if batteries exist */}
        {status.batteries?.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1], delay: 0.40 }}
            className="bg-card border border-border/60 rounded-xl p-4 flex flex-col gap-3 hover:border-border transition-colors duration-150"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-lg bg-chart-2/10 flex items-center justify-center">
                <Battery className="w-4.5 h-4.5 text-chart-2" />
              </div>
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">{t.battery}</span>
            </div>
            <div>
              <div className="text-xl font-bold text-foreground tracking-tight">
                {formatPercent(status.batteries[0].percent)}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {status.batteries[0].status}
                {status.batteries[0].health && <span className="ml-1.5">· {t.batteryHealth}: {status.batteries[0].health}</span>}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {t.cycleCount}: {status.batteries[0].cycle_count}
              </div>
            </div>
          </motion.div>
        ) : (
          /* Network Card takes this slot when no battery */
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1], delay: 0.40 }}
            className="bg-card border border-border/60 rounded-xl p-4 flex flex-col gap-3 hover:border-border transition-colors duration-150"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-lg bg-chart-1/10 flex items-center justify-center">
                <Wifi className="w-4.5 h-4.5 text-chart-1" />
              </div>
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">{t.network}</span>
            </div>
            {(() => {
              const iface = status.network?.find(n => n.rx_rate_mbs > 0 || n.tx_rate_mbs > 0) || status.network?.[0];
              return iface ? (
                <div>
                  <div className="text-sm font-bold text-foreground tracking-tight">{iface.name}</div>
                  <div className="flex gap-3 text-xs text-muted-foreground mt-1">
                    <span>↓ {formatSpeed(iface.rx_rate_mbs)}</span>
                    <span>↑ {formatSpeed(iface.tx_rate_mbs)}</span>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-muted-foreground">—</div>
              );
            })()}
          </motion.div>
        )}

        {/* Network Card — only if battery section is shown (otherwise already placed above) */}
        {status.batteries?.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1], delay: 0.46 }}
            className="bg-card border border-border/60 rounded-xl p-4 flex flex-col gap-3 hover:border-border transition-colors duration-150"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-lg bg-chart-1/10 flex items-center justify-center">
                <Wifi className="w-4.5 h-4.5 text-chart-1" />
              </div>
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">{t.network}</span>
            </div>
            {(() => {
              const iface = status.network?.find(n => n.rx_rate_mbs > 0 || n.tx_rate_mbs > 0) || status.network?.[0];
              return iface ? (
                <div>
                  <div className="text-sm font-bold text-foreground tracking-tight">{iface.name}</div>
                  <div className="flex gap-3 text-xs text-muted-foreground mt-1">
                    <span>↓ {formatSpeed(iface.rx_rate_mbs)}</span>
                    <span>↑ {formatSpeed(iface.tx_rate_mbs)}</span>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-muted-foreground">—</div>
              );
            })()}
          </motion.div>
        )}

        {/* Thermal Card */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1], delay: 0.52 }}
          className="bg-card border border-border/60 rounded-xl p-4 flex flex-col gap-3 hover:border-border transition-colors duration-150"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-chart-3/10 flex items-center justify-center">
              <Thermometer className="w-4.5 h-4.5 text-chart-3" />
            </div>
            <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">{t.thermal}</span>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">{t.cpuTemp}</span>
              <span className="text-foreground font-medium">{formatTemp(status.thermal.cpu_temp)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">{t.gpuTemp}</span>
              <span className="text-foreground font-medium">{formatTemp(status.thermal.gpu_temp)}</span>
            </div>
            {status.thermal.fan_speed > 0 && (
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">{t.fanSpeed}</span>
                <span className="text-foreground font-medium">{status.thermal.fan_speed.toFixed(0)} {t.rpm}</span>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Top Processes */}
      {status.top_processes?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1], delay: 0.58 }}
        >
          <button
            onClick={() => setPage("process")}
            className="text-sm font-semibold text-foreground mb-2 flex items-center gap-1.5 hover:text-primary transition-colors duration-150 group"
          >
            <Activity className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors duration-150" />
            {t.topProcesses}
            <span className="text-xs text-muted-foreground group-hover:text-primary/70 ml-1">→</span>
          </button>
          <table className="w-full text-xs">
            <thead>
              <tr className="text-muted-foreground/60 border-b border-border/40">
                <th className="text-left font-medium py-1.5 pl-1">{t.processName}</th>
                <th className="text-right font-medium py-1.5 w-20">{t.cpuUsage}</th>
                <th className="text-right font-medium py-1.5 pr-1 w-20">{t.memory}</th>
              </tr>
            </thead>
            <tbody>
              {status.top_processes.slice(0, 5).map((proc, i) => (
                <tr key={`${proc.name}-${i}`} className="border-b border-border/20 last:border-0">
                  <td className="py-1.5 pl-1 text-foreground font-medium truncate max-w-[180px]">{proc.name}</td>
                  <td className="py-1.5 text-right text-muted-foreground">{formatPercent(proc.cpu)}</td>
                  <td className="py-1.5 pr-1 text-right text-muted-foreground">{formatPercent(proc.memory)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}

      {/* Quick Actions */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">{t.quickActions}</h3>
        <div className="grid grid-cols-2 gap-3">
          <ActionCard
            icon={Trash2}
            title={t.emptyTrash}
            description={t.emptyTrashDesc}
            onClick={handleEmptyTrash}
            busy={trashBusy}
            result={trashResult}
          />
          <ActionCard
            icon={Zap}
            title={t.flushDns}
            description={t.flushDnsDesc}
            onClick={handleFlushDns}
            busy={dnsBusy}
            result={dnsResult}
          />
        </div>
      </div>
    </motion.div>
  );
}

function ActionCard({ icon: Icon, title, description, onClick, busy, result }: {
  icon: typeof Trash2;
  title: string;
  description: string;
  onClick: () => void;
  busy: boolean;
  result: { msg: string; ok: boolean } | null;
}) {
  const hasResult = result !== null;
  const isSuccess = result?.ok;
  return (
    <button
      onClick={onClick}
      disabled={busy}
      className="flex items-start gap-3 p-4 rounded-xl bg-card border border-border/60 hover:border-border hover:bg-surface-hover active:bg-surface-active transition-colors duration-150 text-left group disabled:opacity-50 disabled:pointer-events-none"
    >
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-150 ${
        hasResult
          ? isSuccess ? "bg-chart-2/10" : "bg-destructive/10"
          : "bg-surface group-hover:bg-surface-active"
      }`}>
        {busy
          ? <Loader2 className="w-4.5 h-4.5 text-muted-foreground animate-spin" />
          : hasResult
            ? isSuccess
              ? <CheckCircle2 className="w-4.5 h-4.5 text-chart-2" />
              : <XCircle className="w-4.5 h-4.5 text-destructive" />
            : <Icon className="w-4.5 h-4.5 text-muted-foreground group-hover:text-foreground transition-colors duration-150" />
        }
      </div>
      <div className="min-w-0">
        <div className="text-sm font-semibold text-foreground">{title}</div>
        <div className={`text-xs mt-0.5 leading-relaxed ${
          hasResult
            ? isSuccess ? "text-chart-2 font-medium" : "text-destructive font-medium"
            : "text-muted-foreground"
        }`}>
          {result?.msg || description}
        </div>
      </div>
    </button>
  );
}
