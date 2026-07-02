import { useFinance } from '@/store/FinanceContext';
import { Card } from '@/components/ui/Card';
import { moneyCents, formatDayMonth } from '@/lib/format';
import { categoryMap, currentMonthKey, largestTransactions } from '@/lib/finance';

export function LargestTransactions() {
  const { data } = useFinance();
  const cats = categoryMap(data);
  const txns = largestTransactions(data, currentMonthKey(data), 7);

  return (
    <Card title="Largest transactions" subtitle="This month">
      <ol className="space-y-2.5">
        {txns.map((t, i) => {
          const cat = cats.get(t.categoryId);
          return (
            <li key={t.id} className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-sm">
                {cat?.icon ?? '💸'}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-content">
                  {t.merchant}
                </div>
                <div className="text-[11px] text-content-subtle">
                  {cat?.name ?? 'Other'} · {formatDayMonth(t.date)}
                </div>
              </div>
              <div className="nums shrink-0 text-sm font-semibold text-content">
                {moneyCents(Math.abs(t.amount))}
              </div>
              <span className="w-4 text-right text-[11px] text-content-subtle">
                {i + 1}
              </span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
