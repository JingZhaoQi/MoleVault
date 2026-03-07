import { GlassCard } from "@/components/common/GlassCard";
import { formatPercent } from "@/lib/format";
import type { BatteryMetrics } from "@/lib/types";

interface BatteryCardProps {
  batteries: BatteryMetrics[];
}

function batteryColor(pct: number): string {
  if (pct >= 50) return "var(--color-success)";
  if (pct >= 20) return "var(--color-warning)";
  return "var(--color-error)";
}

export function BatteryCard({ batteries }: BatteryCardProps) {
  if (batteries.length === 0) return null;

  const bat = batteries[0];
  const color = batteryColor(bat.percent);

  return (
    <GlassCard className="flex flex-col gap-4">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
        Battery
      </h3>

      {/* Percentage bar */}
      <div>
        <div className="mb-1 flex items-baseline justify-between">
          <span className="text-2xl font-bold">
            {formatPercent(bat.percent)}
          </span>
          <span className="text-xs capitalize text-[var(--color-text-muted)]">
            {bat.status}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[var(--color-border)]">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${Math.min(bat.percent, 100)}%`,
              backgroundColor: color,
            }}
          />
        </div>
      </div>

      {/* Details */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-[var(--color-text-muted)]">Health</p>
          <p className="text-sm font-semibold">{bat.health}</p>
        </div>
        <div>
          <p className="text-xs text-[var(--color-text-muted)]">Cycles</p>
          <p className="text-sm font-semibold">{bat.cycle_count}</p>
        </div>
      </div>
    </GlassCard>
  );
}
