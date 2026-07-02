import { useFinance } from '@/store/FinanceContext';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { AlertIcon } from '@/components/ui/icons';
import { money, percent } from '@/lib/format';
import { budgetProgress, currentMonthKey, type BudgetRow } from '@/lib/finance';

const VARIANT: Record<BudgetRow['status'], 'positive' | 'warning' | 'negative'> = {
  ok: 'positive',
  warning: 'warning',
  over: 'negative',
};

export function BudgetProgress() {
  const { data } = useFinance();
  const rows = budgetProgress(data, currentMonthKey(data));
  const pacePct = rows[0] ? Math.round(rows[0].pace * 100) : 0;

  return (
    <Card
      title="Budget progress"
      subtitle={`${pacePct}% of the month elapsed`}
      action={
        <span className="chip bg-warning/10 text-warning">
          <AlertIcon width={12} height={12} /> outpacing
        </span>
      }
    >
      <ul className="space-y-3.5">
        {rows.map((r) => (
          <li key={r.category.id}>
            <div className="mb-1 flex items-center justify-between gap-2 text-sm">
              <span className="flex items-center gap-1.5 text-content">
                <span>{r.category.icon}</span>
                <span className="font-medium">{r.category.name}</span>
                {r.status === 'warning' && (
                  <AlertIcon width={13} height={13} className="text-warning" />
                )}
              </span>
              <span className="nums text-content-muted">
                <span
                  className={
                    r.status === 'over' ? 'font-semibold text-negative' : 'text-content'
                  }
                >
                  {money(r.spent)}
                </span>{' '}
                / {money(r.budget)}
              </span>
            </div>
            <ProgressBar
              value={r.pctSpent}
              variant={VARIANT[r.status]}
              marker={r.pace}
              size="md"
            />
            <div className="mt-1 flex justify-between text-[11px] text-content-subtle">
              <span>{percent(r.pctSpent * 100)} spent</span>
              {r.status === 'over' && (
                <span className="text-negative">
                  {money(r.spent - r.budget)} over budget
                </span>
              )}
              {r.status === 'warning' && (
                <span className="text-warning">ahead of pace</span>
              )}
              {r.status === 'ok' && (
                <span>{money(Math.max(0, r.budget - r.spent))} left</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
