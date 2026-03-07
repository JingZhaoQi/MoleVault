import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatBytes } from "@/lib/format";
import { GlassCard } from "@/components/common/GlassCard";
import type { CleanCategory } from "@/lib/types";

interface CategoryCardProps {
  category: CleanCategory;
  selected: boolean;
  onToggle: () => void;
}

export function CategoryCard({
  category,
  selected,
  onToggle,
}: CategoryCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <GlassCard>
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={selected}
          onChange={onToggle}
          className="h-4 w-4 shrink-0 cursor-pointer rounded border-[var(--color-border)] accent-[#2A9D8F]"
        />
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          {expanded ? (
            <ChevronDown size={16} className="shrink-0 text-[var(--color-text-muted)]" />
          ) : (
            <ChevronRight size={16} className="shrink-0 text-[var(--color-text-muted)]" />
          )}
          <span className="truncate font-medium">{category.name}</span>
        </button>
        <span className="shrink-0 font-mono text-sm text-[var(--color-text-secondary)]">
          {formatBytes(category.size)}
        </span>
      </div>

      {expanded && category.items.length > 0 && (
        <div className="mt-3 space-y-1 border-t border-[var(--color-border)] pt-3">
          {category.items.map((item) => (
            <div
              key={item.path}
              className={cn(
                "flex items-center justify-between gap-4 rounded-md px-2 py-1.5 text-sm",
                "hover:bg-[var(--color-surface-hover)]",
              )}
            >
              <span
                className="min-w-0 truncate font-mono text-xs text-[var(--color-text-secondary)]"
                title={item.path}
              >
                {item.path}
              </span>
              <span className="shrink-0 font-mono text-xs text-[var(--color-text-muted)]">
                {formatBytes(item.size)}
              </span>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}
