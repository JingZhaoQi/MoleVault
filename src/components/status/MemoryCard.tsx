import { GlassCard } from "@/components/common/GlassCard";
import { formatBytes, formatPercent } from "@/lib/format";
import type { MemoryMetrics } from "@/lib/types";

interface MemoryCardProps {
  memory: MemoryMetrics;
}

const pressureStyle: Record<
  MemoryMetrics["pressure"],
  { color: string; label: string }
> = {
  normal: { color: "var(--color-success)", label: "Normal" },
  warn: { color: "var(--color-warning)", label: "Warning" },
  critical: { color: "var(--color-error)", label: "Critical" },
};

export function MemoryCard({ memory }: MemoryCardProps) {
  const ps = pressureStyle[memory.pressure];

  return (
    <GlassCard className="flex flex-col gap-4">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
        Memory
      </h3>

      {/* Usage bar */}
      <div>
        <div className="mb-1 flex items-baseline justify-between">
          <span className="text-2xl font-bold">
            {formatPercent(memory.used_percent)}
          </span>
          <span className="text-xs text-[var(--color-text-muted)]">
            {formatBytes(memory.used)} / {formatBytes(memory.total)}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[var(--color-border)]">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${Math.min(memory.used_percent, 100)}%`,
              backgroundColor: ps.color,
            }}
          />
        </div>
      </div>

      {/* Pressure & cached */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-[var(--color-text-muted)]">Pressure</p>
          <p className="text-sm font-semibold" style={{ color: ps.color }}>
            {ps.label}
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--color-text-muted)]">Cached</p>
          <p className="text-sm font-semibold">{formatBytes(memory.cached)}</p>
        </div>
      </div>
    </GlassCard>
  );
}
