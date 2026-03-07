import { useState } from "react";
import { Trash2, CheckSquare, XSquare } from "lucide-react";
import { formatBytes } from "@/lib/format";
import { useCleanStore } from "@/stores/cleanStore";
import { GlassCard } from "@/components/common/GlassCard";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ErrorDisplay } from "@/components/common/ErrorDisplay";
import { CategoryCard } from "@/components/clean/CategoryCard";

export function CleanPage() {
  const {
    preview,
    cleanResult,
    loading,
    cleaning,
    error,
    selectedCategories,
    scan,
    clean,
    toggleCategory,
    selectAll,
    deselectAll,
  } = useCleanStore();

  const [confirming, setConfirming] = useState(false);

  const selectedCount = selectedCategories.size;
  const selectedSize = preview
    ? preview.categories
        .filter((c) => selectedCategories.has(c.name))
        .reduce((sum, c) => sum + c.size, 0)
    : 0;

  const handleClean = () => {
    setConfirming(false);
    clean();
  };

  return (
    <div className="page-enter">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3 stagger-1">
        <Trash2 size={24} className="text-[var(--color-primary)]" />
        <h1 className="text-2xl font-semibold">System Cleaner</h1>
      </div>

      {/* Controls */}
      <GlassCard className="mb-4 stagger-2">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={scan}
            disabled={loading}
            className="focus-ring shrink-0 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-dark)] disabled:opacity-50"
          >
            {loading ? "Scanning..." : "Scan"}
          </button>

          {preview && !cleanResult && (
            <>
              <button
                onClick={selectAll}
                className="focus-ring flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm transition-colors hover:bg-[var(--color-surface-hover)]"
              >
                <CheckSquare size={14} />
                Select All
              </button>
              <button
                onClick={deselectAll}
                className="focus-ring flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm transition-colors hover:bg-[var(--color-surface-hover)]"
              >
                <XSquare size={14} />
                Deselect All
              </button>

              <div className="ml-auto text-sm text-[var(--color-text-secondary)]">
                Recoverable:{" "}
                <span className="font-mono font-medium text-[var(--color-primary)]">
                  {formatBytes(preview.total_size)}
                </span>
              </div>
            </>
          )}
        </div>
      </GlassCard>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-32">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm text-[var(--color-text-muted)]">
            Scanning for cleanable items...
          </p>
        </div>
      )}

      {/* Error */}
      {error && !loading && !cleaning && (
        <ErrorDisplay message={error} onRetry={scan} />
      )}

      {/* Cleaning in progress */}
      {cleaning && (
        <div className="flex flex-col items-center justify-center py-32">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm text-[var(--color-text-muted)]">
            Cleaning selected items...
          </p>
        </div>
      )}

      {/* Preview results */}
      {!loading && !cleaning && !error && preview && !cleanResult && (
        <>
          <div className="stagger-3 mb-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {preview.categories.map((category) => (
              <CategoryCard
                key={category.name}
                category={category}
                selected={selectedCategories.has(category.name)}
                onToggle={() => toggleCategory(category.name)}
              />
            ))}
          </div>

          {/* Clean action */}
          {selectedCount > 0 && !confirming && (
            <GlassCard className="stagger-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[var(--color-text-secondary)]">
                  {selectedCount} {selectedCount === 1 ? "category" : "categories"} selected
                  {" \u2014 "}
                  <span className="font-mono font-medium text-[var(--color-text)]">
                    {formatBytes(selectedSize)}
                  </span>
                </p>
                <button
                  onClick={() => setConfirming(true)}
                  className="focus-ring rounded-lg bg-[#E76F51] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#d4563c]"
                >
                  Clean Selected
                </button>
              </div>
            </GlassCard>
          )}

          {/* Confirmation section */}
          {confirming && (
            <GlassCard className="stagger-5 border border-[#E76F51]/30">
              <p className="mb-3 text-sm font-medium text-[#E76F51]">
                The following categories will be cleaned:
              </p>
              <ul className="mb-4 space-y-1">
                {preview.categories
                  .filter((c) => selectedCategories.has(c.name))
                  .map((c) => (
                    <li
                      key={c.name}
                      className="flex items-center justify-between text-sm text-[var(--color-text-secondary)]"
                    >
                      <span>{c.name}</span>
                      <span className="font-mono">{formatBytes(c.size)}</span>
                    </li>
                  ))}
              </ul>
              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => setConfirming(false)}
                  className="focus-ring rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm transition-colors hover:bg-[var(--color-surface-hover)]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleClean}
                  className="focus-ring rounded-lg bg-[#E76F51] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#d4563c]"
                >
                  Confirm Clean
                </button>
              </div>
            </GlassCard>
          )}
        </>
      )}

      {/* Clean results */}
      {!loading && !cleaning && cleanResult && (
        <GlassCard className="stagger-3">
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2A9D8F]/15">
              <Trash2 size={24} className="text-[#2A9D8F]" />
            </div>
            <p className="text-lg font-medium">Cleaning Complete</p>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Recovered{" "}
              <span className="font-mono font-medium text-[#2A9D8F]">
                {formatBytes(cleanResult.total_size)}
              </span>
              {" across "}
              {cleanResult.total_items} {cleanResult.total_items === 1 ? "item" : "items"}
            </p>
            <button
              onClick={scan}
              className="focus-ring mt-2 rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm transition-colors hover:bg-[var(--color-surface-hover)]"
            >
              Scan Again
            </button>
          </div>
        </GlassCard>
      )}

      {/* Empty state */}
      {!loading && !cleaning && !error && !preview && !cleanResult && (
        <GlassCard className="stagger-3 flex items-center justify-center py-20">
          <p className="text-[var(--color-text-muted)]">
            Click Scan to find cleanable items on your system
          </p>
        </GlassCard>
      )}
    </div>
  );
}
