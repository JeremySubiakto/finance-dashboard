/** Display formatting helpers. Pure, no side effects. Currency: IDR (Rupiah). */

const idr = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

/** Rp 1.500.000 — Rupiah has no cents in practice, so always whole units. */
export function money(n: number): string {
  return idr.format(Math.round(n));
}

/**
 * Same as `money` — kept as a separate name where the USD model wanted cents.
 * IDR carries no fractional units, so this is whole-Rupiah too.
 */
export function moneyCents(n: number): string {
  return idr.format(Math.round(n));
}

/**
 * Compact Rupiah using Indonesian units: rb (ribu/thousand), jt (juta/million),
 * M (miliar/billion). e.g. Rp 850 rb, Rp 5,5 jt, Rp 172 jt, Rp 1,4 M.
 */
export function moneyCompact(n: number): string {
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  const dec = (x: number) => (x >= 10 ? Math.round(x).toString() : x.toFixed(1).replace('.', ','));
  if (abs >= 1_000_000_000) return `${sign}Rp ${dec(abs / 1_000_000_000)} M`;
  if (abs >= 1_000_000) return `${sign}Rp ${dec(abs / 1_000_000)} jt`;
  if (abs >= 1_000) return `${sign}Rp ${Math.round(abs / 1_000)} rb`;
  return `${sign}Rp ${Math.round(abs)}`;
}

/** Always show a leading +/- (for deltas). */
export function moneySigned(n: number): string {
  const s = money(Math.abs(n));
  return n < 0 ? `-${s}` : `+${s}`;
}

export function percent(n: number, digits = 0): string {
  return `${n.toFixed(digits)}%`;
}

export function percentSigned(n: number, digits = 0): string {
  return `${n >= 0 ? '+' : ''}${n.toFixed(digits)}%`;
}

// Dates stay in the (English) UI's locale; only money is localized to IDR.
const monthLong = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
const monthShort = new Intl.DateTimeFormat('en-US', { month: 'short' });
const dayMonth = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const fullDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

/** Parse an ISO 'YYYY-MM-DD' as a *local* date (avoids UTC off-by-one). */
export function parseDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function formatMonth(iso: string): string {
  return monthLong.format(parseDate(iso));
}

export function formatMonthShort(iso: string): string {
  return monthShort.format(parseDate(iso));
}

export function formatDayMonth(iso: string): string {
  return dayMonth.format(parseDate(iso));
}

export function formatFullDate(iso: string): string {
  return fullDate.format(parseDate(iso));
}

/** "in 3 days", "today", "in 2 weeks", "5 days ago". */
export function relativeDays(targetIso: string, fromIso: string): string {
  const target = parseDate(targetIso).getTime();
  const from = parseDate(fromIso).getTime();
  const days = Math.round((target - from) / 86_400_000);
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days === -1) return 'yesterday';
  if (days > 0) {
    if (days < 14) return `in ${days} days`;
    if (days < 60) return `in ${Math.round(days / 7)} weeks`;
    return `in ${Math.round(days / 30)} months`;
  }
  const a = Math.abs(days);
  if (a < 14) return `${a} days ago`;
  if (a < 60) return `${Math.round(a / 7)} weeks ago`;
  return `${Math.round(a / 30)} months ago`;
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round(
    (parseDate(toIso).getTime() - parseDate(fromIso).getTime()) / 86_400_000,
  );
}

/** Add `n` months to an ISO date, returning an ISO date. */
export function addMonths(iso: string, n: number): string {
  const d = parseDate(iso);
  d.setMonth(d.getMonth() + n);
  return toISO(d);
}

export function addDays(iso: string, n: number): string {
  const d = parseDate(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}

export function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Month key 'YYYY-MM' for grouping. */
export function monthKey(iso: string): string {
  return iso.slice(0, 7);
}
