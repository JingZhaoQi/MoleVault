import {
  AreaChart,
  Area,
  ResponsiveContainer,
  YAxis,
} from "recharts";
import { GlassCard } from "@/components/common/GlassCard";
import { formatSpeed } from "@/lib/format";
import type { NetworkInterface, NetworkHistory } from "@/lib/types";

interface NetworkCardProps {
  interfaces: NetworkInterface[];
  history: NetworkHistory;
}

export function NetworkCard({ interfaces, history }: NetworkCardProps) {
  // Build sparkline data from history arrays
  const chartData = history.rx_history.map((rx, i) => ({
    rx,
    tx: history.tx_history[i] ?? 0,
  }));

  // Aggregate rates across all interfaces
  const totalRx = interfaces.reduce((s, iface) => s + iface.rx_rate_mbs, 0);
  const totalTx = interfaces.reduce((s, iface) => s + iface.tx_rate_mbs, 0);

  // Primary interface for display
  const primary = interfaces[0];

  return (
    <GlassCard className="flex flex-col gap-4">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
        Network
      </h3>

      {/* Speed display */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-[var(--color-text-muted)]">Download</p>
          <p className="font-mono text-lg font-bold text-[var(--color-primary)]">
            {formatSpeed(totalRx)}
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--color-text-muted)]">Upload</p>
          <p className="font-mono text-lg font-bold text-[var(--color-accent)]">
            {formatSpeed(totalTx)}
          </p>
        </div>
      </div>

      {/* Sparkline */}
      {chartData.length > 0 && (
        <div className="h-20">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <YAxis hide domain={[0, "auto"]} />
              <Area
                type="monotone"
                dataKey="rx"
                stroke="#2A9D8F"
                fill="#2A9D8F"
                fillOpacity={0.15}
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="tx"
                stroke="#E9C46A"
                fill="#E9C46A"
                fillOpacity={0.1}
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Interface info */}
      {primary && (
        <div className="border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-text-secondary)]">
          <p>
            {primary.name}
            {primary.ip ? ` — ${primary.ip}` : ""}
          </p>
        </div>
      )}
    </GlassCard>
  );
}
