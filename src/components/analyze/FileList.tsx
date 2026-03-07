import { useState } from "react";
import { Folder, File, ArrowUp, ArrowDown } from "lucide-react";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/cn";
import { useAnalyzeStore } from "@/stores/analyzeStore";
import type { AnalyzeEntry } from "@/lib/types";

type SortKey = "name" | "size" | "type";
type SortDir = "asc" | "desc";

interface FileListProps {
  entries: AnalyzeEntry[];
}

function sortEntries(
  entries: AnalyzeEntry[],
  key: SortKey,
  dir: SortDir,
): AnalyzeEntry[] {
  const sorted = [...entries].sort((a, b) => {
    if (key === "name") return a.name.localeCompare(b.name);
    if (key === "size") return a.size - b.size;
    return Number(b.is_dir) - Number(a.is_dir);
  });
  return dir === "desc" ? sorted.reverse() : sorted;
}

export function FileList({ entries }: FileListProps) {
  const drillDown = useAnalyzeStore((s) => s.drillDown);
  const [sortKey, setSortKey] = useState<SortKey>("size");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "name" ? "asc" : "desc");
    }
  };

  const sorted = sortEntries(entries, sortKey, sortDir);

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return null;
    const Icon = sortDir === "asc" ? ArrowUp : ArrowDown;
    return <Icon size={12} className="ml-1 inline-block" />;
  };

  const headerClass =
    "cursor-pointer select-none px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text)]";

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[var(--color-border)]">
            <th className={headerClass} onClick={() => handleSort("type")}>
              Type
              <SortIcon col="type" />
            </th>
            <th className={headerClass} onClick={() => handleSort("name")}>
              Name
              <SortIcon col="name" />
            </th>
            <th
              className={cn(headerClass, "text-right")}
              onClick={() => handleSort("size")}
            >
              Size
              <SortIcon col="size" />
            </th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((entry) => (
            <tr
              key={entry.path}
              className={cn(
                "border-b border-[var(--color-border)] transition-colors",
                entry.is_dir &&
                  "cursor-pointer hover:bg-[var(--color-surface-hover)]",
              )}
              onClick={() => entry.is_dir && drillDown(entry.path)}
            >
              <td className="px-3 py-2">
                {entry.is_dir ? (
                  <Folder
                    size={16}
                    className="text-[var(--color-primary)]"
                  />
                ) : (
                  <File
                    size={16}
                    className="text-[var(--color-text-muted)]"
                  />
                )}
              </td>
              <td className="px-3 py-2">
                <span
                  className={cn(
                    "font-mono text-xs",
                    entry.is_dir && "font-medium text-[var(--color-primary)]",
                  )}
                >
                  {entry.name}
                </span>
              </td>
              <td className="px-3 py-2 text-right font-mono text-xs text-[var(--color-text-secondary)]">
                {formatBytes(entry.size)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {sorted.length === 0 && (
        <div className="py-12 text-center text-[var(--color-text-muted)]">
          No entries to display
        </div>
      )}
    </div>
  );
}
