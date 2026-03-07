import { GlassCard } from "@/components/common/GlassCard";
import { formatPercent, formatTemp } from "@/lib/format";
import type { CpuMetrics, ThermalMetrics } from "@/lib/types";

interface CpuCardProps {
  cpu: CpuMetrics;
  thermal: ThermalMetrics;
  cpuModel: string;
}

function usageColor(pct: number): string {
  if (pct < 50) return "var(--color-success)";
  if (pct < 80) return "var(--color-warning)";
  return "var(--color-error)";
}

export function CpuCard({ cpu, thermal, cpuModel }: CpuCardProps) {
  return (
    <GlassCard className="flex flex-col gap-4">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
        CPU
      </h3>

      {/* Usage bar */}
      <div>
        <div className="mb-1 flex items-baseline justify-between">
          <span className="text-2xl font-bold">{formatPercent(cpu.usage)}</span>
          <span className="text-xs text-[var(--color-text-muted)]">usage</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[var(--color-border)]">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${Math.min(cpu.usage, 100)}%`,
              backgroundColor: usageColor(cpu.usage),
            }}
          />
        </div>
      </div>

      {/* Load averages */}
      <div className="grid grid-cols-3 gap-2 text-center">
        {([["1m", cpu.load1], ["5m", cpu.load5], ["15m", cpu.load15]] as const).map(
          ([label, value]) => (
            <div key={label}>
              <p className="font-mono text-sm font-bold">{value.toFixed(2)}</p>
              <p className="text-xs text-[var(--color-text-muted)]">{label}</p>
            </div>
          ),
        )}
      </div>

      {/* Model & temp */}
      <div className="space-y-1 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-text-secondary)]">
        <p className="truncate" title={cpuModel}>
          {cpuModel}
        </p>
        {thermal.cpu_temp > 0 && (
          <p>Temperature: {formatTemp(thermal.cpu_temp)}</p>
        )}
      </div>
    </GlassCard>
  );
}
