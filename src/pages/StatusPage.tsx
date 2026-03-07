import { Activity } from "lucide-react";
import { useSystemStatus } from "@/hooks/useSystemStatus";
import { GlassCard } from "@/components/common/GlassCard";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ErrorDisplay } from "@/components/common/ErrorDisplay";
import { HealthScoreRing } from "@/components/status/HealthScoreRing";
import { CpuCard } from "@/components/status/CpuCard";
import { MemoryCard } from "@/components/status/MemoryCard";
import { DiskCard } from "@/components/status/DiskCard";
import { NetworkCard } from "@/components/status/NetworkCard";
import { BatteryCard } from "@/components/status/BatteryCard";
import { ProcessList } from "@/components/status/ProcessList";

export function StatusPage() {
  const { status, error } = useSystemStatus(1000);

  if (error && !status) {
    return (
      <div className="page-enter">
        <div className="mb-6 flex items-center gap-3">
          <Activity size={24} className="text-[var(--color-primary)]" />
          <h1 className="text-2xl font-semibold">System Status</h1>
        </div>
        <ErrorDisplay message={error} />
      </div>
    );
  }

  if (!status) {
    return (
      <div className="page-enter flex flex-col items-center justify-center py-32">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-sm text-[var(--color-text-muted)]">
          Loading system metrics...
        </p>
      </div>
    );
  }

  const hasBatteries = status.batteries.length > 0;

  return (
    <div className="page-enter">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <Activity size={24} className="text-[var(--color-primary)]" />
        <h1 className="text-2xl font-semibold">System Status</h1>
      </div>

      {/* Row 1: Health score + Hardware info */}
      <div className="stagger-1 mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <GlassCard className="flex items-center justify-center py-6">
          <HealthScoreRing
            score={status.health_score}
            message={status.health_score_msg}
          />
        </GlassCard>

        <GlassCard className="flex flex-col justify-center gap-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
            Hardware
          </h3>
          <div className="space-y-2 text-sm">
            <InfoRow label="Model" value={status.hardware.model} />
            <InfoRow label="OS" value={status.hardware.os_version} />
            <InfoRow label="CPU" value={status.hardware.cpu_model} />
            <InfoRow label="RAM" value={status.hardware.total_ram} />
            <InfoRow label="Disk" value={status.hardware.disk_size} />
            <InfoRow label="Uptime" value={status.uptime} />
          </div>
        </GlassCard>
      </div>

      {/* Row 2: CPU | Memory | Disk */}
      <div className="stagger-2 mb-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        <CpuCard
          cpu={status.cpu}
          thermal={status.thermal}
          cpuModel={status.hardware.cpu_model}
        />
        <MemoryCard memory={status.memory} />
        <DiskCard disks={status.disks} />
      </div>

      {/* Row 3: Network | Battery (optional) | Processes */}
      <div
        className={`stagger-3 grid grid-cols-1 gap-4 ${
          hasBatteries ? "md:grid-cols-3" : "md:grid-cols-2"
        }`}
      >
        <NetworkCard
          interfaces={status.network}
          history={status.network_history}
        />
        {hasBatteries && <BatteryCard batteries={status.batteries} />}
        <ProcessList processes={status.top_processes} />
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="shrink-0 text-xs text-[var(--color-text-muted)]">
        {label}
      </span>
      <span className="truncate text-right font-mono text-xs">{value}</span>
    </div>
  );
}
