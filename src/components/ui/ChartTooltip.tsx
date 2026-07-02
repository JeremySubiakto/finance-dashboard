interface TooltipEntry {
  name?: string;
  value?: number | string;
  color?: string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
  /** Formats numeric values for display. */
  formatter?: (v: number) => string;
  /** Hide series names (for single-series charts). */
  hideName?: boolean;
}

/** Themed replacement for Recharts' default tooltip. */
export function ChartTooltip({
  active,
  payload,
  label,
  formatter,
  hideName,
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-card">
      {label && <div className="mb-1 font-medium text-content">{label}</div>}
      {payload.map((p, i) => {
        const v = typeof p.value === 'number' && formatter ? formatter(p.value) : p.value;
        return (
          <div key={i} className="flex items-center gap-2">
            {p.color && (
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ background: p.color }}
              />
            )}
            {!hideName && p.name && <span className="text-content-muted">{p.name}</span>}
            <span className="nums ml-auto pl-3 font-semibold text-content">{v}</span>
          </div>
        );
      })}
    </div>
  );
}
