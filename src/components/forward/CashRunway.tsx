import { useFinance } from '@/store/FinanceContext';
import { Card } from '@/components/ui/Card';
import { money } from '@/lib/format';
import { avgMonthlyExpenses, cashRunwayMonths, liquidCash } from '@/lib/finance';

export function CashRunway() {
  const { data } = useFinance();
  const months = cashRunwayMonths(data);
  const cash = liquidCash(data);
  const burn = avgMonthlyExpenses(data);

  // Visual: 12 month-blocks, filled by runway. 3mo / 6mo guide rails.
  const blocks = Array.from({ length: 12 }, (_, i) => i);
  const status = months >= 6 ? 'positive' : months >= 3 ? 'warning' : 'negative';
  const fill =
    status === 'positive'
      ? 'bg-positive'
      : status === 'warning'
        ? 'bg-warning'
        : 'bg-negative';
  const label =
    status === 'positive' ? 'Healthy' : status === 'warning' ? 'Getting there' : 'Low';

  return (
    <Card title="Cash runway" subtitle="Months your savings would cover">
      <div className="flex items-baseline gap-2">
        <span className="stat">{months.toFixed(1)}</span>
        <span className="text-sm text-content-subtle">months</span>
        <span
          className={`chip ml-auto ${
            status === 'positive'
              ? 'bg-positive/10 text-positive'
              : status === 'warning'
                ? 'bg-warning/10 text-warning'
                : 'bg-negative/10 text-negative'
          }`}
        >
          {label}
        </span>
      </div>

      <div className="mt-4 flex gap-1">
        {blocks.map((i) => {
          const filled = i < Math.floor(months);
          const partial = i === Math.floor(months) && months % 1 > 0;
          return (
            <div
              key={i}
              className="relative h-8 flex-1 overflow-hidden rounded bg-surface-2"
              title={`Month ${i + 1}`}
            >
              {filled && <div className={`h-full w-full ${fill}`} />}
              {partial && (
                <div className={`h-full ${fill}`} style={{ width: `${(months % 1) * 100}%` }} />
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-content-subtle">
        <span>0</span>
        <span>3 mo</span>
        <span>6 mo</span>
        <span>12+</span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-surface-2 p-3">
          <div className="text-[11px] text-content-subtle">Liquid savings</div>
          <div className="nums font-semibold text-content">{money(cash)}</div>
        </div>
        <div className="rounded-xl bg-surface-2 p-3">
          <div className="text-[11px] text-content-subtle">Avg monthly spend</div>
          <div className="nums font-semibold text-content">{money(burn)}</div>
        </div>
      </div>
    </Card>
  );
}
