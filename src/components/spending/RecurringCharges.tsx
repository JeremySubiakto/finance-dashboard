import { useFinance } from '@/store/FinanceContext';
import { Card } from '@/components/ui/Card';
import { money, moneyCents, formatDayMonth } from '@/lib/format';
import { recurringMonthlyTotal } from '@/lib/finance';

export function RecurringCharges() {
  const { data } = useFinance();
  const items = [...data.recurring].sort((a, b) => b.monthlyAmount - a.monthlyAmount);
  const total = recurringMonthlyTotal(data);

  return (
    <Card
      title="Recurring & subscriptions"
      subtitle={`${items.length} detected`}
      action={
        <div className="text-right">
          <div className="nums text-lg font-semibold text-content">{money(total)}</div>
          <div className="text-[11px] text-content-subtle">per month</div>
        </div>
      }
    >
      <ul className="-mx-1 max-h-72 space-y-0.5 overflow-y-auto">
        {items.map((r) => (
          <li
            key={r.id}
            className="flex items-center justify-between gap-3 rounded-lg px-1 py-1.5"
          >
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-content">{r.merchant}</div>
              <div className="text-[11px] text-content-subtle">
                {r.cadence === 'monthly' ? 'Monthly' : r.cadence === 'yearly' ? 'Yearly' : 'Weekly'}{' '}
                · next {formatDayMonth(r.nextChargeDate)}
              </div>
            </div>
            <div className="shrink-0 text-right">
              <div className="nums text-sm font-medium text-content">
                {moneyCents(r.amount)}
              </div>
              {r.cadence !== 'monthly' && (
                <div className="text-[11px] text-content-subtle nums">
                  {moneyCents(r.monthlyAmount)}/mo
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
