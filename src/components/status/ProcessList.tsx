import { GlassCard } from "@/components/common/GlassCard";
import { formatPercent } from "@/lib/format";
import type { ProcessInfo } from "@/lib/types";

interface ProcessListProps {
  processes: ProcessInfo[];
}

export function ProcessList({ processes }: ProcessListProps) {
  const sorted = [...processes].sort((a, b) => b.cpu - a.cpu);

  return (
    <GlassCard className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
        Top Processes
      </h3>

      <div className="overflow-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)] text-xs text-[var(--color-text-muted)]">
              <th className="pb-2 pr-4 font-medium">Name</th>
              <th className="pb-2 pr-4 text-right font-medium">CPU</th>
              <th className="pb-2 text-right font-medium">Memory</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((proc, i) => (
              <tr
                key={`${proc.name}-${i}`}
                className="border-b border-[var(--color-border)] transition-colors last:border-0 hover:bg-[var(--color-surface-hover)]"
                style={{
                  backgroundColor:
                    i % 2 === 1 ? "var(--color-surface)" : "transparent",
                }}
              >
                <td className="truncate py-1.5 pr-4 font-mono text-xs">
                  {proc.name}
                </td>
                <td className="py-1.5 pr-4 text-right font-mono text-xs">
                  {formatPercent(proc.cpu)}
                </td>
                <td className="py-1.5 text-right font-mono text-xs">
                  {proc.memory.toFixed(1)} MB
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
}
