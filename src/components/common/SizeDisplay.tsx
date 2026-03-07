import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/cn";

interface SizeDisplayProps {
  bytes: number;
  className?: string;
}

export function SizeDisplay({ bytes, className }: SizeDisplayProps) {
  return (
    <span className={cn("font-mono text-sm", className)}>
      {formatBytes(bytes)}
    </span>
  );
}
