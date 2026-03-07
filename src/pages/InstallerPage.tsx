import { useState } from "react";
import { Download, CheckSquare, XSquare } from "lucide-react";
import { formatBytes } from "@/lib/format";
import { useInstallerStore } from "@/stores/installerStore";
import { GlassCard } from "@/components/common/GlassCard";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ErrorDisplay } from "@/components/common/ErrorDisplay";

function typeBadgeColor(fileType: string): string {
  const t = fileType.toUpperCase();
  if (t === ".DMG") return "bg-[#2A9D8F]/15 text-[#2A9D8F]";
  if (t === ".PKG") return "bg-[#E9C46A]/15 text-[#E9C46A]";
  if (t === ".ISO") return "bg-[#E76F51]/15 text-[#E76F51]";
  return "bg-[var(--color-surface-hover)] text-[var(--color-text-secondary)]";
}

export function InstallerPage() {
  const {
    files,
    selectedPaths,
    loading,
    deleting,
    error,
    scan,
    remove,
    togglePath,
    selectAll,
    deselectAll,
  } = useInstallerStore();

  const [confirming, setConfirming] = useState(false);

  const selectedSize = files
    .filter((f) => selectedPaths.has(f.path))
    .reduce((sum, f) => sum + f.size, 0);

  const handleDelete = () => {
    setConfirming(false);
    remove();
  };

  return (
    <div className="page-enter">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3 stagger-1">
        <Download size={24} className="text-[var(--color-primary)]" />
        <h1 className="text-2xl font-semibold">Installer Cleaner</h1>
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

          {files.length > 0 && (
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
                {files.length} {files.length === 1 ? "file" : "files"} found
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
            Scanning for installer files...
          </p>
        </div>
      )}

      {/* Error */}
      {error && !loading && !deleting && (
        <ErrorDisplay message={error} onRetry={scan} />
      )}

      {/* Deleting */}
      {deleting && (
        <div className="flex flex-col items-center justify-center py-32">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm text-[var(--color-text-muted)]">
            Deleting selected installers...
          </p>
        </div>
      )}

      {/* File table */}
      {!loading && !deleting && !error && files.length > 0 && (
        <>
          <GlassCard className="stagger-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-left text-[var(--color-text-muted)]">
                  <th className="pb-3 pr-3 font-medium" />
                  <th className="pb-3 pr-3 font-medium">File</th>
                  <th className="pb-3 pr-3 font-medium">Type</th>
                  <th className="pb-3 pr-3 font-medium">Size</th>
                  <th className="pb-3 font-medium">Path</th>
                </tr>
              </thead>
              <tbody>
                {files.map((file) => (
                  <tr
                    key={file.path}
                    className="border-b border-[var(--color-border)]/50 transition-colors hover:bg-[var(--color-surface-hover)]"
                  >
                    <td className="py-2.5 pr-3">
                      <input
                        type="checkbox"
                        checked={selectedPaths.has(file.path)}
                        onChange={() => togglePath(file.path)}
                        className="h-4 w-4 cursor-pointer rounded border-[var(--color-border)] accent-[#2A9D8F]"
                      />
                    </td>
                    <td className="py-2.5 pr-3 font-medium">{file.name}</td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${typeBadgeColor(file.file_type)}`}
                      >
                        {file.file_type.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[var(--color-text-secondary)]">
                      {formatBytes(file.size)}
                    </td>
                    <td className="py-2.5">
                      <span
                        className="block max-w-xs truncate font-mono text-xs text-[var(--color-text-muted)]"
                        title={file.path}
                      >
                        {file.path}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </GlassCard>

          {/* Delete action */}
          {selectedPaths.size > 0 && !confirming && (
            <GlassCard className="stagger-4 mt-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[var(--color-text-secondary)]">
                  {selectedPaths.size}{" "}
                  {selectedPaths.size === 1 ? "file" : "files"} selected
                  {" \u2014 "}
                  <span className="font-mono font-medium text-[var(--color-text)]">
                    {formatBytes(selectedSize)}
                  </span>
                </p>
                <button
                  onClick={() => setConfirming(true)}
                  className="focus-ring rounded-lg bg-[#E76F51] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#d4563c]"
                >
                  Delete Selected
                </button>
              </div>
            </GlassCard>
          )}

          {/* Confirmation */}
          {confirming && (
            <GlassCard className="stagger-5 mt-4 border border-[#E76F51]/30">
              <p className="mb-3 text-sm font-medium text-[#E76F51]">
                The following installer files will be permanently deleted:
              </p>
              <ul className="mb-4 space-y-1">
                {files
                  .filter((f) => selectedPaths.has(f.path))
                  .map((f) => (
                    <li
                      key={f.path}
                      className="flex items-center justify-between text-sm text-[var(--color-text-secondary)]"
                    >
                      <span>
                        {f.name}{" "}
                        <span className="text-xs text-[var(--color-text-muted)]">
                          ({f.file_type.toUpperCase()})
                        </span>
                      </span>
                      <span className="font-mono">{formatBytes(f.size)}</span>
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
                  onClick={handleDelete}
                  className="focus-ring rounded-lg bg-[#E76F51] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#d4563c]"
                >
                  Confirm Delete
                </button>
              </div>
            </GlassCard>
          )}
        </>
      )}

      {/* Empty state */}
      {!loading && !deleting && !error && files.length === 0 && (
        <GlassCard className="stagger-3 flex items-center justify-center py-20">
          <p className="text-[var(--color-text-muted)]">
            Click Scan to find installer files on your system
          </p>
        </GlassCard>
      )}
    </div>
  );
}
