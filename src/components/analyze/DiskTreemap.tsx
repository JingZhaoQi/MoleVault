import { Treemap, ResponsiveContainer } from "recharts";
import { formatBytes } from "@/lib/format";
import { useAnalyzeStore } from "@/stores/analyzeStore";
import type { AnalyzeEntry } from "@/lib/types";

const DIR_COLORS = [
  "#2A9D8F",
  "#238B80",
  "#1C7971",
  "#156762",
  "#0E5553",
] as const;
const FILE_COLORS = [
  "#E9C46A",
  "#D4AD50",
  "#BF9736",
  "#AA811C",
  "#956B02",
] as const;

function buildTreemapData(entries: AnalyzeEntry[]) {
  return entries
    .filter((e) => e.size > 0)
    .map((entry, i) => ({
      name: entry.name,
      value: entry.size,
      fill: entry.is_dir
        ? DIR_COLORS[i % DIR_COLORS.length]
        : FILE_COLORS[i % FILE_COLORS.length],
      path: entry.path,
      is_dir: entry.is_dir,
    }));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomContent(props: any) {
  const { x, y, width, height, name, value, fill } = props;

  const showLabel = width > 60 && height > 30;
  const showSize = width > 60 && height > 46;

  if (width < 4 || height < 4) return <g />;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={fill ?? "#2A9D8F"}
        stroke="var(--color-bg)"
        strokeWidth={2}
        rx={4}
        style={{ cursor: "pointer" }}
      />
      {showLabel && (
        <text
          x={x + width / 2}
          y={y + height / 2 + (showSize ? -6 : 0)}
          textAnchor="middle"
          dominantBaseline="central"
          fill="#fff"
          fontSize={Math.min(12, width / 8)}
          fontWeight={500}
        >
          {name && name.length > width / 8
            ? name.slice(0, Math.floor(width / 8)) + "..."
            : name}
        </text>
      )}
      {showSize && (
        <text
          x={x + width / 2}
          y={y + height / 2 + 10}
          textAnchor="middle"
          dominantBaseline="central"
          fill="rgba(255,255,255,0.75)"
          fontSize={Math.min(10, width / 10)}
        >
          {formatBytes(value)}
        </text>
      )}
    </g>
  );
}

interface DiskTreemapProps {
  entries: AnalyzeEntry[];
}

export function DiskTreemap({ entries }: DiskTreemapProps) {
  const drillDown = useAnalyzeStore((s) => s.drillDown);
  const data = buildTreemapData(entries);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center py-20 text-[var(--color-text-muted)]">
        No entries to display
      </div>
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleClick = (node: any) => {
    if (node?.is_dir && node?.path) {
      drillDown(node.path);
    }
  };

  return (
    <div className="h-[500px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <Treemap
          data={data as Record<string, unknown>[]}
          dataKey="value"
          nameKey="name"
          content={<CustomContent />}
          onClick={handleClick}
          isAnimationActive={false}
        />
      </ResponsiveContainer>
    </div>
  );
}
