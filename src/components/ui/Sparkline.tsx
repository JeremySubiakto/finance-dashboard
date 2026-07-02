import { Area, AreaChart, ResponsiveContainer, YAxis } from 'recharts';

interface SparklineProps {
  data: number[];
  /** Tailwind text-color class drives the line color via currentColor. */
  colorClass?: string;
  height?: number;
}

/** Tiny trend line with a soft fill. Color comes from `currentColor`. */
export function Sparkline({ data, colorClass = 'text-brand', height = 44 }: SparklineProps) {
  const series = data.map((v, i) => ({ i, v }));
  const min = Math.min(...data);
  const max = Math.max(...data);
  return (
    <div className={colorClass} style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={series} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="spark" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity={0.28} />
              <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
            </linearGradient>
          </defs>
          {/* Pad the domain a touch so the line isn't glued to the edges. */}
          <YAxis hide domain={[min - (max - min) * 0.15, max + (max - min) * 0.15]} />
          <Area
            type="monotone"
            dataKey="v"
            stroke="currentColor"
            strokeWidth={2}
            fill="url(#spark)"
            isAnimationActive={false}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
