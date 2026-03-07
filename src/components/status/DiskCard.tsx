import { PieChart, Pie, ResponsiveContainer } from "recharts";
import { GlassCard } from "@/components/common/GlassCard";
import { formatBytes, formatPercent } from "@/lib/format";
import type { DiskMetrics } from "@/lib/types";

interface DiskCardProps {
  disks: DiskMetrics[];
}

function DiskDonut({ disk }: { disk: DiskMetrics }) {
  const free = disk.total - disk.used;
  const data = [
    { name: "used", value: disk.used, fill: "#2A9D8F" },
    { name: "free", value: Math.max(free, 0), fill: "rgba(0,0,0,0.08)" },
  ];

  return (
    <div className="flex items-center gap-3">
      <div className="h-16 w-16 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              cx="50%"
              cy="50%"
              innerRadius={20}
              outerRadius={30}
              startAngle={90}
              endAngle={-270}
              strokeWidth={0}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold" title={disk.mount}>
          {disk.mount}
        </p>
        <p className="text-xs text-[var(--color-text-muted)]">
          {formatBytes(disk.used)} / {formatBytes(disk.total)} &middot;{" "}
          {formatPercent(disk.used_percent)}
        </p>
        <p className="text-xs text-[var(--color-text-muted)]">
          {disk.fstype}
          {disk.external ? " (external)" : ""}
        </p>
      </div>
    </div>
  );
}

export function DiskCard({ disks }: DiskCardProps) {
  return (
    <GlassCard className="flex flex-col gap-4">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
        Disks
      </h3>
      <div className="flex flex-col gap-3">
        {disks.map((disk) => (
          <DiskDonut key={disk.mount} disk={disk} />
        ))}
      </div>
    </GlassCard>
  );
}
