import { useFinance } from '@/store/FinanceContext';
import { Card } from '@/components/ui/Card';
import { money } from '@/lib/format';
import { accountGroups, isLiability } from '@/lib/finance';

export function AccountBalancesCard() {
  const { data } = useFinance();
  const groups = accountGroups(data);

  return (
    <Card title="Account balances">
      <ul className="space-y-2.5">
        {groups.flatMap((g) =>
          g.accounts.map((a) => {
            const liability = isLiability(a);
            return (
              <li key={a.id} className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-content">
                    {a.name}
                  </div>
                  <div className="text-xs text-content-subtle">
                    {a.institution} · {g.label} ··{a.mask}
                  </div>
                </div>
                <div
                  className={`nums shrink-0 text-sm font-semibold ${
                    liability ? 'text-negative' : 'text-content'
                  }`}
                >
                  {money(a.balance)}
                </div>
              </li>
            );
          }),
        )}
      </ul>
    </Card>
  );
}
