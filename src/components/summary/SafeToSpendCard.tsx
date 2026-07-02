import { useFinance } from '@/store/FinanceContext';
import { money } from '@/lib/format';
import { safeToSpend } from '@/lib/finance';

/**
 * The hero metric: what's actually free to spend this month after bills,
 * savings, goal contributions, and discretionary spend already made.
 * Visually emphasized with the brand gradient.
 */
export function SafeToSpendCard() {
  const { data } = useFinance();
  const s = safeToSpend(data);

  const rows: { label: string; value: number; sign: '+' | '−' }[] = [
    { label: 'Monthly income', value: s.income, sign: '+' },
    { label: 'Bills & recurring', value: s.bills, sign: '−' },
    { label: 'Savings & goals', value: s.savings, sign: '−' },
    { label: 'Spent so far', value: s.spentSoFar, sign: '−' },
  ];

  return (
    <section className="card relative overflow-hidden border-0 bg-gradient-to-br from-brand to-brand/70 text-white shadow-lg">
      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
      <div className="relative">
        <h2 className="text-sm font-medium text-white/80">Safe to spend</h2>
        <div className="mt-1 text-4xl font-bold tracking-tight nums">
          {money(s.safe)}
        </div>
        <p className="mt-0.5 text-xs text-white/70">free for the rest of this month</p>

        <dl className="mt-4 space-y-1.5 border-t border-white/20 pt-3 text-sm">
          {rows.map((r) => (
            <div key={r.label} className="flex items-center justify-between">
              <dt className="text-white/75">{r.label}</dt>
              <dd className="nums font-medium text-white">
                {r.sign} {money(r.value)}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
