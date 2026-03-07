import { useState } from "react";
import { FolderX, CheckSquare, XSquare } from "lucide-react";
import { formatBytes } from "@/lib/format";
import { usePurgeStore } from "@/stores/purgeStore";
import { GlassCard } from "@/components/common/GlassCard";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ErrorDisplay } from "@/components/common/ErrorDisplay";

export function PurgePage() {
  const {
    projects,
    selectedPaths,
    loading,
    purging,
    error,
    scan,
    purge,
    togglePath,
    selectAll,
    deselectAll,
  } = usePurgeStore();

  const [confirming, setConfirming] = useState(false);

  const selectedSize = projects
    .filter((p) => selectedPaths.has(p.path))
    .reduce((sum, p) => sum + p.size, 0);

  const handlePurge = () => {
    setConfirming(false);
    purge();
  };

  return (
    <div className="page-enter">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3 stagger-1">
        <FolderX size={24} className="text-[var(--color-primary)]" />
        <h1 className="text-2xl font-semibold">Build Artifact Purger</h1>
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

          {projects.length > 0 && (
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
                {projects.length} {projects.length === 1 ? "project" : "projects"} found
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
            Scanning for build artifacts...
          </p>
        </div>
      )}

      {/* Error */}
      {error && !loading && !purging && (
        <ErrorDisplay message={error} onRetry={scan} />
      )}

      {/* Purging */}
      {purging && (
        <div className="flex flex-col items-center justify-center py-32">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm text-[var(--color-text-muted)]">
            Purging selected artifacts...
          </p>
        </div>
      )}

      {/* Project table */}
      {!loading && !purging && !error && projects.length > 0 && (
        <>
          <GlassCard className="stagger-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-left text-[var(--color-text-muted)]">
                  <th className="pb-3 pr-3 font-medium" />
                  <th className="pb-3 pr-3 font-medium">Project</th>
                  <th className="pb-3 pr-3 font-medium">Type</th>
                  <th className="pb-3 pr-3 font-medium">Size</th>
                  <th className="pb-3 font-medium">Path</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((project) => (
                  <tr
                    key={project.path}
                    className="border-b border-[var(--color-border)]/50 transition-colors hover:bg-[var(--color-surface-hover)]"
                  >
                    <td className="py-2.5 pr-3">
                      <input
                        type="checkbox"
                        checked={selectedPaths.has(project.path)}
                        onChange={() => togglePath(project.path)}
                        className="h-4 w-4 cursor-pointer rounded border-[var(--color-border)] accent-[#2A9D8F]"
                      />
                    </td>
                    <td className="py-2.5 pr-3 font-medium">{project.name}</td>
                    <td className="py-2.5 pr-3">
                      <span className="rounded-full bg-[#E9C46A]/15 px-2 py-0.5 text-xs font-medium text-[#E9C46A]">
                        {project.artifact_type}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[var(--color-text-secondary)]">
                      {formatBytes(project.size)}
                    </td>
                    <td className="py-2.5">
                      <span
                        className="block max-w-xs truncate font-mono text-xs text-[var(--color-text-muted)]"
                        title={project.path}
                      >
                        {project.path}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </GlassCard>

          {/* Purge action */}
          {selectedPaths.size > 0 && !confirming && (
            <GlassCard className="stagger-4 mt-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[var(--color-text-secondary)]">
                  {selectedPaths.size}{" "}
                  {selectedPaths.size === 1 ? "project" : "projects"} selected
                  {" \u2014 "}
                  <span className="font-mono font-medium text-[var(--color-text)]">
                    {formatBytes(selectedSize)}
                  </span>
                </p>
                <button
                  onClick={() => setConfirming(true)}
                  className="focus-ring rounded-lg bg-[#E76F51] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#d4563c]"
                >
                  Purge Selected
                </button>
              </div>
            </GlassCard>
          )}

          {/* Confirmation */}
          {confirming && (
            <GlassCard className="stagger-5 mt-4 border border-[#E76F51]/30">
              <p className="mb-3 text-sm font-medium text-[#E76F51]">
                The following build artifacts will be permanently deleted:
              </p>
              <ul className="mb-4 space-y-1">
                {projects
                  .filter((p) => selectedPaths.has(p.path))
                  .map((p) => (
                    <li
                      key={p.path}
                      className="flex items-center justify-between text-sm text-[var(--color-text-secondary)]"
                    >
                      <span>
                        {p.name}{" "}
                        <span className="text-xs text-[var(--color-text-muted)]">
                          ({p.artifact_type})
                        </span>
                      </span>
                      <span className="font-mono">{formatBytes(p.size)}</span>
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
                  onClick={handlePurge}
                  className="focus-ring rounded-lg bg-[#E76F51] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#d4563c]"
                >
                  Confirm Purge
                </button>
              </div>
            </GlassCard>
          )}
        </>
      )}

      {/* Empty state */}
      {!loading && !purging && !error && projects.length === 0 && (
        <GlassCard className="stagger-3 flex items-center justify-center py-20">
          <p className="text-[var(--color-text-muted)]">
            Click Scan to find build artifacts on your system
          </p>
        </GlassCard>
      )}
    </div>
  );
}
