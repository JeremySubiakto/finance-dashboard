import { useFinance } from '@/store/FinanceContext';
import { Card } from '@/components/ui/Card';
import { money, moneySigned, formatMonth } from '@/lib/format';
import { cashFlow, currentMonthKey } from '@/lib/finance';

export function CashFlowCard() {
  const { data } = useFinance();
  const mKey = currentMonthKey(data);
  const { income, expenses, net } = cashFlow(data, mKey);
  const inPct = income + expenses > 0 ? (income / (income + expenses)) * 100 : 0;

  return (
    <Card title="Cash flow" subtitle={formatMonth(`${mKey}-01`)}>
      <div className="flex items-baseline gap-2">
        <span className={`stat ${net >= 0 ? 'text-content' : 'text-negative'}`}>
          {moneySigned(net)}
        </span>
        <span className="text-xs text-content-subtle">net so far</span>
      </div>

      {/* In vs out bar */}
      <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full bg-positive" style={{ width: `${inPct}%` }} />
        <div className="h-full bg-negative" style={{ width: `${100 - inPct}%` }} />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div>
          <div className="flex items-center gap-1.5 text-content-muted">
            <span className="h-2 w-2 rounded-full bg-positive" /> In
          </div>
          <div className="nums font-semibold text-content">{money(income)}</div>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-content-muted">
            <span className="h-2 w-2 rounded-full bg-negative" /> Out
          </div>
          <div className="nums font-semibold text-content">{money(expenses)}</div>
        </div>
      </div>
    </Card>
  );
}
