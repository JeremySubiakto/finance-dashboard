import { useFinance } from '@/store/FinanceContext';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { CheckIcon } from '@/components/ui/icons';
import { money, percent, formatMonth, formatFullDate } from '@/lib/format';
import { goalProjections } from '@/lib/finance';

export function Goals() {
  const { data } = useFinance();
  const projections = goalProjections(data);

  return (
    <Card title="Goals" subtitle="Projected completion at current pace">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {projections.map((p) => {
          const done = p.remaining <= 0;
          return (
            <div
              key={p.goal.id}
              className="rounded-xl border border-border bg-surface-2 p-3.5"
            >
              <div className="mb-2 flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{p.goal.icon}</span>
                  <span className="text-sm font-semibold text-content">{p.goal.name}</span>
                </div>
                {done ? (
                  <span className="chip bg-positive/10 text-positive">
                    <CheckIcon width={12} height={12} /> Funded
                  </span>
                ) : p.behind ? (
                  <span className="chip bg-warning/10 text-warning">behind</span>
                ) : (
                  <span className="chip bg-positive/10 text-positive">on track</span>
                )}
              </div>

              <div className="mb-1.5 flex items-baseline justify-between text-sm">
                <span className="nums font-semibold text-content">
                  {money(p.goal.currentAmount)}
                </span>
                <span className="nums text-xs text-content-subtle">
                  of {money(p.goal.targetAmount)}
                </span>
              </div>
              <ProgressBar value={p.pct} variant={done ? 'positive' : 'brand'} />

              <div className="mt-2 flex items-center justify-between text-[11px] text-content-subtle">
                <span>{percent(p.pct * 100)} · {money(p.goal.monthlyContribution)}/mo</span>
                {p.projectedDate && !done && (
                  <span className={p.behind ? 'text-warning' : ''}>
                    ready {formatMonth(p.projectedDate)}
                  </span>
                )}
              </div>
              {p.goal.targetDate && !done && (
                <div className="mt-0.5 text-[11px] text-content-subtle">
                  target {formatFullDate(p.goal.targetDate)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
