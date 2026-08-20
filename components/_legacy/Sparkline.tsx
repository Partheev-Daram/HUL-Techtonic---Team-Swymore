"use client";

interface SparklineProps {
  data: number[];
  color?: string;
  width?: number;
  height?: number;
  climbing?: boolean;
}

// A tiny inline sparkline. Normalizes data to the box.
export default function Sparkline({
  data,
  color = "var(--text-ghost)",
  width = 44,
  height = 14,
  climbing = false,
}: SparklineProps) {
  const n = data.length;
  if (n === 0) return null;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const step = width / (n - 1 || 1);
  const pts = data
    .map((d, i) => {
      const x = i * step;
      const y = height - ((d - min) / range) * height;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible"
      aria-hidden
    >
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth={climbing ? 1.5 : 1}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={climbing ? 1 : 0.85}
      />
      {climbing && (
        <circle
          cx={width}
          cy={height - ((data[n - 1] - min) / range) * height}
          r={1.6}
          fill={color}
        />
      )}
    </svg>
  );
}
