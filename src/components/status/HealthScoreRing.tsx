import { useEffect, useRef } from "react";

interface HealthScoreRingProps {
  score: number;
  message: string;
}

const RADIUS = 70;
const STROKE = 10;
const SIZE = (RADIUS + STROKE) * 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function scoreColor(score: number): string {
  if (score >= 80) return "#2A9D8F";
  if (score >= 50) return "#E9C46A";
  return "#E76F51";
}

export function HealthScoreRing({ score, message }: HealthScoreRingProps) {
  const circleRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const el = circleRef.current;
    if (!el) return;
    const target = (score / 100) * CIRCUMFERENCE;
    // Reset to 0 then animate
    el.style.transition = "none";
    el.style.strokeDasharray = `0 ${CIRCUMFERENCE}`;
    // Force reflow
    el.getBoundingClientRect();
    el.style.transition =
      "stroke-dasharray 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)";
    el.style.strokeDasharray = `${target} ${CIRCUMFERENCE - target}`;
  }, [score]);

  const color = scoreColor(score);

  return (
    <div className="flex flex-col items-center gap-3">
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="drop-shadow-md"
      >
        {/* Background track */}
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="var(--color-border)"
          strokeWidth={STROKE}
        />
        {/* Score arc */}
        <circle
          ref={circleRef}
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={color}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={`0 ${CIRCUMFERENCE}`}
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
        {/* Score number */}
        <text
          x={SIZE / 2}
          y={SIZE / 2}
          textAnchor="middle"
          dominantBaseline="central"
          style={{
            fontSize: "48px",
            fontFamily: "var(--font-sans)",
            fontWeight: 700,
            fill: color,
          }}
        >
          {score}
        </text>
      </svg>
      <p className="text-sm text-[var(--color-text-secondary)]">{message}</p>
    </div>
  );
}
