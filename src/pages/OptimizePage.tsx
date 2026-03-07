import { Gauge } from "lucide-react";
import { cn } from "@/lib/cn";
import { useOptimizeStore } from "@/stores/optimizeStore";
import { GlassCard } from "@/components/common/GlassCard";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ErrorDisplay } from "@/components/common/ErrorDisplay";

const statusConfig = {
  ok: {
    dot: "bg-[#2A9D8F]",
    label: "OK",
  },
  warning: {
    dot: "bg-[#E9C46A]",
    label: "Warning",
  },
  critical: {
    dot: "bg-[#E76F51]",
    label: "Critical",
  },
} as const;

export function OptimizePage() {
  const {
    result,
    loading,
    fixing,
    error,
    skippedItems,
    check,
    fix,
    toggleSkip,
  } = useOptimizeStore();

  const fixableItems = result
    ? result.items.filter(
        (item) => item.status !== "ok" && !skippedItems.has(item.id),
      )
    : [];
  const hasFixable = fixableItems.length > 0;

  return (
    <div className="page-enter">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3 stagger-1">
        <Gauge size={24} className="text-[var(--color-primary)]" />
        <h1 className="text-2xl font-semibold">System Optimizer</h1>
      </div>

      {/* Controls */}
      <GlassCard className="mb-4 stagger-2">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={check}
            disabled={loading}
            className="focus-ring shrink-0 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-dark)] disabled:opacity-50"
          >
            {loading ? "Checking..." : "Check System"}
          </button>

          {result && !fixing && hasFixable && (
            <button
              onClick={fix}
              className="focus-ring shrink-0 rounded-lg bg-[#E9C46A] px-4 py-2 text-sm font-medium text-gray-900 transition-colors hover:bg-[#dbb544]"
            >
              Fix All ({fixableItems.length})
            </button>
          )}

          {result && (
            <p className="ml-auto text-sm text-[var(--color-text-secondary)]">
              {result.summary}
            </p>
          )}
        </div>
      </GlassCard>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-32">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm text-[var(--color-text-muted)]">
            Running system checks...
          </p>
        </div>
      )}

      {/* Error */}
      {error && !loading && !fixing && (
        <ErrorDisplay message={error} onRetry={check} />
      )}

      {/* Fixing in progress */}
      {fixing && (
        <div className="flex flex-col items-center justify-center py-32">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm text-[var(--color-text-muted)]">
            Applying optimizations...
          </p>
        </div>
      )}

      {/* Results */}
      {!loading && !fixing && !error && result && (
        <div className="stagger-3 space-y-3">
          {result.items.map((item) => {
            const config = statusConfig[item.status];
            const skipped = skippedItems.has(item.id);

            return (
              <GlassCard key={item.id} className={cn(skipped && "opacity-50")}>
                <div className="flex items-center gap-4">
                  {/* Status dot */}
                  <span
                    className={cn(
                      "h-2.5 w-2.5 shrink-0 rounded-full",
                      config.dot,
                    )}
                    title={config.label}
                  />

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{item.name}</span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-medium",
                          item.status === "ok" &&
                            "bg-[#2A9D8F]/15 text-[#2A9D8F]",
                          item.status === "warning" &&
                            "bg-[#E9C46A]/15 text-[#b8960a]",
                          item.status === "critical" &&
                            "bg-[#E76F51]/15 text-[#E76F51]",
                        )}
                      >
                        {config.label}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-[var(--color-text-secondary)]">
                      {item.description}
                    </p>
                  </div>

                  {/* Skip toggle */}
                  {item.status !== "ok" && (
                    <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm text-[var(--color-text-muted)]">
                      <input
                        type="checkbox"
                        checked={skipped}
                        onChange={() => toggleSkip(item.id)}
                        className="h-4 w-4 rounded border-[var(--color-border)] accent-[#2A9D8F]"
                      />
                      Skip
                    </label>
                  )}
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* Empty state */}
      {!loading && !fixing && !error && !result && (
        <GlassCard className="stagger-3 flex items-center justify-center py-20">
          <p className="text-[var(--color-text-muted)]">
            Click Check System to run optimization checks
          </p>
        </GlassCard>
      )}
    </div>
  );
}
