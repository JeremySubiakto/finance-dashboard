import { ArrowDownIcon, ArrowUpIcon } from './icons';

interface DeltaProps {
  /** The signed change to display. */
  value: number;
  /** How to render the number. */
  format: (n: number) => string;
  /**
   * When true, a *decrease* is "good" (green) — use for spending/expenses.
   * Default false: an increase is good (net worth, income).
   */
  invert?: boolean;
  className?: string;
}

/** A small up/down pill that colors good vs. bad changes consistently. */
export function Delta({ value, format, invert = false, className = '' }: DeltaProps) {
  if (value === 0) {
    return (
      <span className={`chip shrink-0 whitespace-nowrap bg-surface-2 text-content-subtle ${className}`}>
        {format(0)}
      </span>
    );
  }
  const up = value > 0;
  const good = invert ? !up : up;
  const color = good
    ? 'bg-positive/10 text-positive'
    : 'bg-negative/10 text-negative';
  const Icon = up ? ArrowUpIcon : ArrowDownIcon;
  return (
    <span className={`chip nums shrink-0 whitespace-nowrap ${color} ${className}`}>
      <Icon width={12} height={12} />
      {format(Math.abs(value))}
    </span>
  );
}
