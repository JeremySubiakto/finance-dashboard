import { useFinance } from '@/store/FinanceContext';
import { Card } from '@/components/ui/Card';
import { Delta } from '@/components/ui/Delta';
import { Sparkline } from '@/components/ui/Sparkline';
import { money, moneyCompact } from '@/lib/format';
import { netWorth, totalAssets, totalLiabilities } from '@/lib/finance';

export function NetWorthCard() {
  const { data } = useFinance();
  const nw = netWorth(data);
  const series = data.history.map((h) => h.netWorth);
  const prev = series.length > 1 ? series[series.length - 2] : nw;
  const change = nw - prev;

  return (
    <Card title="Net worth">
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
        <span className="text-2xl font-semibold tracking-tight text-content nums">
          {money(nw)}
        </span>
        <Delta value={change} format={moneyCompact} />
      </div>
      <p className="mt-1 text-xs text-content-subtle">
        {moneyCompact(totalAssets(data))} assets ·{' '}
        {moneyCompact(totalLiabilities(data))} debts
      </p>
      <div className="mt-3">
        <Sparkline data={series} colorClass="text-brand" />
      </div>
    </Card>
  );
}
