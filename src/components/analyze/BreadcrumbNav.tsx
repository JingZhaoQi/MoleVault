import { ChevronRight } from "lucide-react";
import { useAnalyzeStore } from "@/stores/analyzeStore";

export function BreadcrumbNav() {
  const currentPath = useAnalyzeStore((s) => s.currentPath);
  const goToPath = useAnalyzeStore((s) => s.goToPath);

  if (!currentPath) return null;

  const segments = currentPath.split("/").filter(Boolean);

  return (
    <nav className="flex items-center gap-1 overflow-x-auto text-sm">
      <button
        onClick={() => goToPath("/")}
        className="shrink-0 rounded px-1.5 py-0.5 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]"
      >
        /
      </button>
      {segments.map((segment, i) => {
        const path = "/" + segments.slice(0, i + 1).join("/");
        const isLast = i === segments.length - 1;
        return (
          <span key={path} className="flex shrink-0 items-center gap-1">
            <ChevronRight
              size={14}
              className="text-[var(--color-text-muted)]"
            />
            {isLast ? (
              <span className="rounded px-1.5 py-0.5 font-medium">
                {segment}
              </span>
            ) : (
              <button
                onClick={() => goToPath(path)}
                className="rounded px-1.5 py-0.5 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]"
              >
                {segment}
              </button>
            )}
          </span>
        );
      })}
    </nav>
  );
}
