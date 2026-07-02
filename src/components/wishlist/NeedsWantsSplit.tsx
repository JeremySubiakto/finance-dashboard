import { useFinance } from '@/store/FinanceContext';
import { Card } from '@/components/ui/Card';
import { money, percent, formatMonth } from '@/lib/format';
import { budgetFramework } from '@/lib/finance';

const TARGETS = { needs: 50, wants: 30, savings: 20 };

export function NeedsWantsSplit() {
  const { data } = useFinance();
  const f = budgetFramework(data);

  const segments = [
    { key: 'needs', label: 'Needs', value: f.needs, pct: f.needsPct, target: TARGETS.needs, color: 'bg-brand', text: 'text-brand' },
    { key: 'wants', label: 'Wants', value: f.wants, pct: f.wantsPct, target: TARGETS.wants, color: 'bg-warning', text: 'text-warning' },
    { key: 'savings', label: 'Savings', value: f.savings, pct: f.savingsPct, target: TARGETS.savings, color: 'bg-positive', text: 'text-positive' },
  ];

  return (
    <Card
      title="Needs vs. wants"
      subtitle={`50/30/20 · based on ${formatMonth(`${f.monthSource}-01`)}`}
    >
      {/* Actual stacked bar */}
      <div className="mb-1 flex h-3.5 overflow-hidden rounded-full">
        {segments.map((s) => (
          <div
            key={s.key}
            className={s.color}
            style={{ width: `${Math.max(0, s.pct)}%` }}
            title={`${s.label}: ${percent(s.pct)}`}
          />
        ))}
      </div>
      {/* Target reference bar */}
      <div className="flex h-1.5 overflow-hidden rounded-full opacity-40">
        <div className="bg-brand" style={{ width: `${TARGETS.needs}%` }} />
        <div className="bg-warning" style={{ width: `${TARGETS.wants}%` }} />
        <div className="bg-positive" style={{ width: `${TARGETS.savings}%` }} />
      </div>
      <div className="mt-1 text-[11px] text-content-subtle">Lower bar = 50/30/20 target</div>

      <ul className="mt-4 space-y-3">
        {segments.map((s) => {
          const diff = s.pct - s.target;
          const good = s.key === 'savings' ? diff >= 0 : diff <= 0;
          return (
            <li key={s.key} className="flex items-center gap-3">
              <span className={`h-2.5 w-2.5 rounded-full ${s.color}`} />
              <span className="w-16 text-sm font-medium text-content">{s.label}</span>
              <span className="nums w-20 text-sm font-semibold text-content">
                {percent(s.pct)}
              </span>
              <span className="nums flex-1 text-sm text-content-muted">{money(s.value)}</span>
              <span
                className={`nums text-xs ${good ? 'text-positive' : 'text-content-subtle'}`}
              >
                target {percent(s.target)}
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
