interface ProgressBarProps {
  /** 0..1 (values > 1 are clamped visually but can be flagged via `over`). */
  value: number;
  variant?: 'brand' | 'positive' | 'warning' | 'negative';
  /** Optional pace marker (0..1) - e.g. fraction of month elapsed. */
  marker?: number;
  className?: string;
  /** Height utility class, defaults to h-2. */
  size?: 'sm' | 'md' | 'lg';
}

const FILL: Record<NonNullable<ProgressBarProps['variant']>, string> = {
  brand: 'bg-brand',
  positive: 'bg-positive',
  warning: 'bg-warning',
  negative: 'bg-negative',
};

const HEIGHT = { sm: 'h-1.5', md: 'h-2', lg: 'h-3' };

export function ProgressBar({
  value,
  variant = 'brand',
  marker,
  className = '',
  size = 'md',
}: ProgressBarProps) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div
      className={`relative w-full overflow-hidden rounded-full bg-surface-2 ${HEIGHT[size]} ${className}`}
    >
      <div
        className={`h-full rounded-full transition-all duration-500 ${FILL[variant]}`}
        style={{ width: `${pct}%` }}
      />
      {marker !== undefined && marker > 0 && marker < 1 && (
        <div
          className="absolute top-0 h-full w-px bg-content/50"
          style={{ left: `${marker * 100}%` }}
          title={`Pace: ${Math.round(marker * 100)}%`}
        />
      )}
    </div>
  );
}
