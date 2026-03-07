import { useState } from "react";
import { HardDrive, LayoutGrid, List, Search, ArrowUp } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatBytes } from "@/lib/format";
import { useAnalyzeStore } from "@/stores/analyzeStore";
import { GlassCard } from "@/components/common/GlassCard";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ErrorDisplay } from "@/components/common/ErrorDisplay";
import { BreadcrumbNav } from "@/components/analyze/BreadcrumbNav";
import { DiskTreemap } from "@/components/analyze/DiskTreemap";
import { FileList } from "@/components/analyze/FileList";

type ViewMode = "treemap" | "list";

export function AnalyzePage() {
  const { result, currentPath, pathHistory, loading, error, scan, goUp } =
    useAnalyzeStore();
  const [inputPath, setInputPath] = useState("~");
  const [view, setView] = useState<ViewMode>("treemap");

  const handleScan = () => {
    const path = inputPath.trim();
    if (path) scan(path);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleScan();
  };

  return (
    <div className="page-enter">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <HardDrive size={24} className="text-[var(--color-primary)]" />
        <h1 className="text-2xl font-semibold">Disk Analyzer</h1>
      </div>

      {/* Controls */}
      <GlassCard className="mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-0 flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
            />
            <input
              type="text"
              value={inputPath}
              onChange={(e) => setInputPath(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter path to scan..."
              className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] py-2 pl-9 pr-3 text-sm outline-none transition-colors focus:border-[var(--color-primary)]"
            />
          </div>

          <button
            onClick={handleScan}
            disabled={loading}
            className="focus-ring shrink-0 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-dark)] disabled:opacity-50"
          >
            {loading ? "Scanning..." : "Scan"}
          </button>

          {pathHistory.length > 0 && (
            <button
              onClick={goUp}
              disabled={loading}
              className="focus-ring shrink-0 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm transition-colors hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
              title="Go up"
            >
              <ArrowUp size={16} />
            </button>
          )}

          <div className="flex shrink-0 overflow-hidden rounded-lg border border-[var(--color-border)]">
            <button
              onClick={() => setView("treemap")}
              className={cn(
                "px-3 py-2 transition-colors",
                view === "treemap"
                  ? "bg-[var(--color-primary)] text-white"
                  : "hover:bg-[var(--color-surface-hover)]",
              )}
              title="Treemap view"
            >
              <LayoutGrid size={16} />
            </button>
            <button
              onClick={() => setView("list")}
              className={cn(
                "px-3 py-2 transition-colors",
                view === "list"
                  ? "bg-[var(--color-primary)] text-white"
                  : "hover:bg-[var(--color-surface-hover)]",
              )}
              title="List view"
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Breadcrumb */}
      {currentPath && (
        <div className="mb-4">
          <BreadcrumbNav />
        </div>
      )}

      {/* Content */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-32">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm text-[var(--color-text-muted)]">
            Scanning directory...
          </p>
        </div>
      )}

      {error && !loading && (
        <ErrorDisplay message={error} onRetry={() => scan(currentPath || inputPath)} />
      )}

      {!loading && !error && result && (
        <>
          <GlassCard className="mb-4">
            {view === "treemap" ? (
              <DiskTreemap entries={result.entries} />
            ) : (
              <FileList entries={result.entries} />
            )}
          </GlassCard>

          {/* Footer */}
          <GlassCard className="flex items-center justify-between text-sm text-[var(--color-text-secondary)]">
            <span>
              Total size:{" "}
              <span className="font-mono font-medium text-[var(--color-text)]">
                {formatBytes(result.total_size)}
              </span>
            </span>
            <span>
              Files:{" "}
              <span className="font-mono font-medium text-[var(--color-text)]">
                {result.total_files.toLocaleString()}
              </span>
            </span>
          </GlassCard>
        </>
      )}

      {!loading && !error && !result && (
        <GlassCard className="flex items-center justify-center py-20">
          <p className="text-[var(--color-text-muted)]">
            Enter a path and click Scan to analyze disk usage
          </p>
        </GlassCard>
      )}
    </div>
  );
}
