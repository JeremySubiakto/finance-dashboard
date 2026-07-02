import { useFinance } from '@/store/FinanceContext';
import { Card } from '@/components/ui/Card';
import { money, moneyCents, formatDayMonth, relativeDays } from '@/lib/format';
import { upcomingBills } from '@/lib/finance';

export function UpcomingBills() {
  const { data } = useFinance();
  const { bills, total, projectedMonthEndBalance } = upcomingBills(data, 28);

  return (
    <Card
      title="Upcoming bills"
      subtitle="Next 4 weeks"
      action={
        <div className="text-right">
          <div className="nums text-lg font-semibold text-content">{money(total)}</div>
          <div className="text-[11px] text-content-subtle">due soon</div>
        </div>
      }
    >
      <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
        {bills.map((b) => {
          const rel = relativeDays(b.dueDate, data.asOf);
          const soon = b.dueDate <= data.asOf || rel.includes('day');
          return (
            <li key={b.id} className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-content">{b.name}</div>
                <div className="text-[11px] text-content-subtle">
                  {formatDayMonth(b.dueDate)} · {rel}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="nums text-sm font-medium text-content">
                  {moneyCents(b.amount)}
                </span>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    soon ? 'bg-warning' : 'bg-content-subtle/40'
                  }`}
                />
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 rounded-xl bg-surface-2 p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-content-muted">Projected month-end cash</span>
          <span
            className={`nums text-sm font-semibold ${
              projectedMonthEndBalance >= 0 ? 'text-content' : 'text-negative'
            }`}
          >
            {money(projectedMonthEndBalance)}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-content-subtle">
          Liquid cash plus expected income, minus bills due before month end.
        </p>
      </div>
    </Card>
  );
}
