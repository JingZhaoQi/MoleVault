import { useMemo } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatBytes } from "@/lib/format";
import type { UninstallApp } from "@/lib/types";

interface AppListProps {
  apps: UninstallApp[];
  selectedApp: UninstallApp | null;
  searchQuery: string;
  sortBy: "name" | "size";
  onSelect: (app: UninstallApp) => void;
  onSearchChange: (q: string) => void;
  onSortChange: (s: "name" | "size") => void;
}

export function AppList({
  apps,
  selectedApp,
  searchQuery,
  sortBy,
  onSelect,
  onSearchChange,
  onSortChange,
}: AppListProps) {
  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase();
    const list = q
      ? apps.filter((a) => a.name.toLowerCase().includes(q))
      : apps;

    return [...list].sort((a, b) =>
      sortBy === "size"
        ? b.size - a.size
        : a.name.localeCompare(b.name),
    );
  }, [apps, searchQuery, sortBy]);

  return (
    <div className="flex h-full flex-col">
      {/* Search */}
      <div className="relative mb-3">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
        />
        <input
          type="text"
          placeholder="Search apps..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] py-2 pl-9 pr-3 text-sm outline-none transition-colors focus:border-[#2A9D8F]"
        />
      </div>

      {/* Sort */}
      <div className="mb-2 flex gap-1">
        <button
          onClick={() => onSortChange("name")}
          className={cn(
            "rounded-md px-2 py-1 text-xs transition-colors",
            sortBy === "name"
              ? "bg-[#2A9D8F]/15 text-[#2A9D8F]"
              : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)]",
          )}
        >
          Name
        </button>
        <button
          onClick={() => onSortChange("size")}
          className={cn(
            "rounded-md px-2 py-1 text-xs transition-colors",
            sortBy === "size"
              ? "bg-[#2A9D8F]/15 text-[#2A9D8F]"
              : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)]",
          )}
        >
          Size
        </button>
      </div>

      {/* List */}
      <div className="flex-1 space-y-1 overflow-y-auto">
        {filtered.map((app) => (
          <button
            key={app.path}
            onClick={() => onSelect(app)}
            className={cn(
              "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors",
              selectedApp?.path === app.path
                ? "bg-[#2A9D8F]/15 text-[#2A9D8F]"
                : "hover:bg-[var(--color-surface-hover)]",
            )}
          >
            <span className="min-w-0 truncate">{app.name}</span>
            <span className="shrink-0 pl-2 font-mono text-xs text-[var(--color-text-muted)]">
              {formatBytes(app.size)}
            </span>
          </button>
        ))}
        {filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
            No apps found
          </p>
        )}
      </div>
    </div>
  );
}
