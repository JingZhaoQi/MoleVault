import { useState } from "react";
import { PackageX } from "lucide-react";
import { formatBytes } from "@/lib/format";
import { useUninstallStore } from "@/stores/uninstallStore";
import { GlassCard } from "@/components/common/GlassCard";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ErrorDisplay } from "@/components/common/ErrorDisplay";
import { AppList } from "@/components/uninstall/AppList";

const categoryLabels: Record<string, string> = {
  cache: "Caches",
  preference: "Preferences",
  support: "Application Support",
  log: "Logs",
  launch_agent: "Launch Agents",
};

export function UninstallPage() {
  const {
    apps,
    selectedApp,
    loading,
    uninstalling,
    error,
    searchQuery,
    sortBy,
    loadApps,
    selectApp,
    uninstall,
    setSearch,
    setSort,
  } = useUninstallStore();

  const [confirming, setConfirming] = useState(false);

  const handleUninstall = () => {
    if (!selectedApp) return;
    setConfirming(false);
    uninstall(selectedApp.name);
  };

  const remnantsByCategory = selectedApp
    ? selectedApp.remnants.reduce<Record<string, typeof selectedApp.remnants>>(
        (acc, r) => {
          const key = r.category;
          if (!acc[key]) acc[key] = [];
          acc[key].push(r);
          return acc;
        },
        {},
      )
    : {};

  const totalRemnantSize = selectedApp
    ? selectedApp.remnants.reduce((sum, r) => sum + r.size, 0)
    : 0;

  return (
    <div className="page-enter">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3 stagger-1">
        <PackageX size={24} className="text-[var(--color-primary)]" />
        <h1 className="text-2xl font-semibold">App Uninstaller</h1>
      </div>

      {/* Controls */}
      <GlassCard className="mb-4 stagger-2">
        <div className="flex items-center gap-3">
          <button
            onClick={loadApps}
            disabled={loading}
            className="focus-ring shrink-0 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-dark)] disabled:opacity-50"
          >
            {loading ? "Loading..." : "Load Apps"}
          </button>
          {apps.length > 0 && (
            <span className="text-sm text-[var(--color-text-secondary)]">
              {apps.length} {apps.length === 1 ? "app" : "apps"} found
            </span>
          )}
        </div>
      </GlassCard>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-32">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm text-[var(--color-text-muted)]">
            Scanning installed applications...
          </p>
        </div>
      )}

      {/* Error */}
      {error && !loading && !uninstalling && (
        <ErrorDisplay message={error} onRetry={loadApps} />
      )}

      {/* Uninstalling */}
      {uninstalling && (
        <div className="flex flex-col items-center justify-center py-32">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm text-[var(--color-text-muted)]">
            Uninstalling {selectedApp?.name}...
          </p>
        </div>
      )}

      {/* App list + detail */}
      {!loading && !uninstalling && !error && apps.length > 0 && (
        <div className="stagger-3 grid grid-cols-5 gap-4">
          {/* Left: app list */}
          <GlassCard className="col-span-2 max-h-[calc(100vh-14rem)] overflow-hidden">
            <AppList
              apps={apps}
              selectedApp={selectedApp}
              searchQuery={searchQuery}
              sortBy={sortBy}
              onSelect={selectApp}
              onSearchChange={setSearch}
              onSortChange={setSort}
            />
          </GlassCard>

          {/* Right: detail panel */}
          <div className="col-span-3">
            {selectedApp ? (
              <GlassCard>
                {/* App info */}
                <div className="mb-4 border-b border-[var(--color-border)] pb-4">
                  <h2 className="text-lg font-semibold">{selectedApp.name}</h2>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-sm text-[var(--color-text-secondary)]">
                    <div>
                      <span className="text-[var(--color-text-muted)]">Path: </span>
                      <span className="font-mono text-xs">{selectedApp.path}</span>
                    </div>
                    <div>
                      <span className="text-[var(--color-text-muted)]">Version: </span>
                      <span>{selectedApp.version || "Unknown"}</span>
                    </div>
                    <div>
                      <span className="text-[var(--color-text-muted)]">App size: </span>
                      <span className="font-mono">{formatBytes(selectedApp.size)}</span>
                    </div>
                    <div>
                      <span className="text-[var(--color-text-muted)]">Remnants: </span>
                      <span className="font-mono">{formatBytes(totalRemnantSize)}</span>
                    </div>
                  </div>
                </div>

                {/* Remnants by category */}
                {selectedApp.remnants.length > 0 ? (
                  <div className="mb-4 space-y-4">
                    {Object.entries(remnantsByCategory).map(([cat, items]) => (
                      <div key={cat}>
                        <h3 className="mb-2 text-sm font-medium text-[var(--color-text-secondary)]">
                          {categoryLabels[cat] ?? cat}
                          <span className="ml-2 font-mono text-xs text-[var(--color-text-muted)]">
                            ({items.length})
                          </span>
                        </h3>
                        <div className="space-y-1">
                          {items.map((r) => (
                            <div
                              key={r.path}
                              className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm hover:bg-[var(--color-surface-hover)]"
                            >
                              <span
                                className="min-w-0 truncate font-mono text-xs text-[var(--color-text-secondary)]"
                                title={r.path}
                              >
                                {r.path}
                              </span>
                              <span className="shrink-0 pl-2 font-mono text-xs text-[var(--color-text-muted)]">
                                {formatBytes(r.size)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mb-4 text-sm text-[var(--color-text-muted)]">
                    No remnant files detected
                  </p>
                )}

                {/* Uninstall action */}
                {!confirming && (
                  <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-4">
                    <p className="text-sm text-[var(--color-text-secondary)]">
                      Total:{" "}
                      <span className="font-mono font-medium text-[var(--color-text)]">
                        {formatBytes(selectedApp.size + totalRemnantSize)}
                      </span>
                    </p>
                    <button
                      onClick={() => setConfirming(true)}
                      className="focus-ring rounded-lg bg-[#E76F51] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#d4563c]"
                    >
                      Uninstall
                    </button>
                  </div>
                )}

                {/* Confirmation */}
                {confirming && (
                  <div className="rounded-lg border border-[#E76F51]/30 p-4">
                    <p className="mb-3 text-sm font-medium text-[#E76F51]">
                      This will remove {selectedApp.name} and all its remnant files.
                    </p>
                    <div className="flex items-center justify-end gap-3">
                      <button
                        onClick={() => setConfirming(false)}
                        className="focus-ring rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm transition-colors hover:bg-[var(--color-surface-hover)]"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleUninstall}
                        className="focus-ring rounded-lg bg-[#E76F51] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#d4563c]"
                      >
                        Confirm Uninstall
                      </button>
                    </div>
                  </div>
                )}
              </GlassCard>
            ) : (
              <GlassCard className="flex items-center justify-center py-20">
                <p className="text-[var(--color-text-muted)]">
                  Select an app to view details
                </p>
              </GlassCard>
            )}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && !uninstalling && !error && apps.length === 0 && (
        <GlassCard className="stagger-3 flex items-center justify-center py-20">
          <p className="text-[var(--color-text-muted)]">
            Click Load Apps to scan installed applications
          </p>
        </GlassCard>
      )}
    </div>
  );
}
