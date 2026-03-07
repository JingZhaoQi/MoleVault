import { cn } from "@/lib/cn";

interface HealthBadgeProps {
  score: number;
  className?: string;
}

export function HealthBadge({ score, className }: HealthBadgeProps) {
  const level =
    score >= 80 ? "good" : score >= 50 ? "warning" : "critical";

  const config = {
    good: {
      bg: "bg-[var(--color-success)]/15",
      text: "text-[var(--color-success)]",
      label: "Good",
    },
    warning: {
      bg: "bg-[var(--color-warning)]/15",
      text: "text-[var(--color-warning)]",
      label: "Warning",
    },
    critical: {
      bg: "bg-[var(--color-error)]/15",
      text: "text-[var(--color-error)]",
      label: "Critical",
    },
  }[level];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium",
        config.bg,
        config.text,
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {config.label}
    </span>
  );
}
