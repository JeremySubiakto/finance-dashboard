import { useFinance } from '@/store/FinanceContext';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ClockIcon,
  TargetIcon,
  TrashIcon,
} from '@/components/ui/icons';
import { money, percent, formatMonth, relativeDays } from '@/lib/format';
import {
  evaluateWishlist,
  nextToFund,
  type Affordability,
  type WishlistEval,
} from '@/lib/finance';
import type { Priority } from '@/types';

const AFFORD: Record<Affordability, { label: string; dot: string; text: string; bar: string }> = {
  green: { label: 'Fits this month', dot: 'bg-positive', text: 'text-positive', bar: 'bg-positive' },
  amber: { label: 'Eats into savings', dot: 'bg-warning', text: 'text-warning', bar: 'bg-warning' },
  red: { label: 'Would derail a goal', dot: 'bg-negative', text: 'text-negative', bar: 'bg-negative' },
};

const PRIORITY: Record<Priority, string> = {
  high: 'bg-negative/10 text-negative',
  medium: 'bg-warning/10 text-warning',
  low: 'bg-surface-2 text-content-subtle',
};

const VARIANT: Record<Affordability, 'positive' | 'warning' | 'negative'> = {
  green: 'positive',
  amber: 'warning',
  red: 'negative',
};

export function Wishlist() {
  const { data, reorderWishlist, promoteToGoal, removeWishlistItem } = useFinance();
  const evals = evaluateWishlist(data);
  const next = nextToFund(evals);

  return (
    <Card
      title="Needs & wants wishlist"
      subtitle={`Wants allowance ${money(data.settings.wantsAllowance)}/mo · ${data.settings.coolingOffDays}-day cooling-off`}
      action={
        <div className="hidden items-center gap-2.5 text-[11px] text-content-muted sm:flex">
          {(['green', 'amber', 'red'] as Affordability[]).map((k) => (
            <span key={k} className="flex items-center gap-1">
              <span className={`h-2 w-2 rounded-full ${AFFORD[k].dot}`} />
              {AFFORD[k].label}
            </span>
          ))}
        </div>
      }
    >
      {/* Next to fund spotlight */}
      {next && (
        <div className="mb-4 flex items-center gap-3 rounded-xl border border-brand/30 bg-brand-soft/60 p-3">
          <TargetIcon className="shrink-0 text-brand" width={18} height={18} />
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-medium uppercase tracking-wide text-brand">
              Next to fund
            </div>
            <div className="truncate text-sm font-semibold text-content">
              {next.item.name} · {money(next.item.price)}
            </div>
          </div>
          <button
            type="button"
            className="btn shrink-0"
            onClick={() => promoteToGoal(next.item.id)}
          >
            Promote to goal
          </button>
        </div>
      )}

      <ul className="space-y-2.5">
        {evals.map((e, i) => (
          <WishRow
            key={e.item.id}
            e={e}
            asOf={data.asOf}
            isFirst={i === 0}
            isLast={i === evals.length - 1}
            onUp={() => reorderWishlist(e.item.id, 'up')}
            onDown={() => reorderWishlist(e.item.id, 'down')}
            onPromote={() => promoteToGoal(e.item.id)}
            onRemove={() => removeWishlistItem(e.item.id)}
          />
        ))}
      </ul>

      {evals.length === 0 && (
        <p className="py-8 text-center text-sm text-content-subtle">
          Your wishlist is empty.
        </p>
      )}
    </Card>
  );
}

interface RowProps {
  e: WishlistEval;
  asOf: string;
  isFirst: boolean;
  isLast: boolean;
  onUp: () => void;
  onDown: () => void;
  onPromote: () => void;
  onRemove: () => void;
}

function WishRow({ e, asOf, isFirst, isLast, onUp, onDown, onPromote, onRemove }: RowProps) {
  const a = AFFORD[e.affordability];
  const needsSaveUp = e.remaining > 0 && e.monthsToAfford > 1;

  return (
    <li className="group relative flex gap-3 rounded-xl border border-border bg-surface-2/40 p-3">
      {/* Affordability accent */}
      <span className={`absolute left-0 top-3 bottom-3 w-1 rounded-full ${a.bar}`} />

      {/* Rank controls */}
      <div className="flex flex-col items-center justify-center gap-0.5 pl-1">
        <button
          type="button"
          onClick={onUp}
          disabled={isFirst}
          aria-label="Move up"
          className="rounded p-0.5 text-content-subtle transition-colors hover:text-brand disabled:opacity-25"
        >
          <ChevronUpIcon width={15} height={15} />
        </button>
        <button
          type="button"
          onClick={onDown}
          disabled={isLast}
          aria-label="Move down"
          className="rounded p-0.5 text-content-subtle transition-colors hover:text-brand disabled:opacity-25"
        >
          <ChevronDownIcon width={15} height={15} />
        </button>
      </div>

      {/* Main */}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-semibold text-content">
                {e.item.name}
              </span>
              <span className={`chip ${PRIORITY[e.item.priority]}`}>{e.item.priority}</span>
            </div>
            <div className="mt-0.5 text-[11px] text-content-subtle">
              {e.item.category} · {e.item.classification === 'need' ? 'Need' : 'Want'} · added{' '}
              {relativeDays(e.item.dateAdded, asOf)}
            </div>
          </div>
          <div className="shrink-0 text-right">
            <div className="nums text-sm font-semibold text-content">{money(e.item.price)}</div>
            <div className={`text-[11px] ${a.text}`}>{a.label}</div>
          </div>
        </div>

        {/* Cooling-off / save-up */}
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          {e.coolingOff ? (
            <span className="chip bg-surface-2 text-content-muted">
              <ClockIcon width={12} height={12} /> pending · {e.coolingOffDaysLeft}d left
            </span>
          ) : (
            <span className="chip bg-positive/10 text-positive">
              <CheckIcon width={12} height={12} /> ready to buy
            </span>
          )}

          {needsSaveUp && (
            <div className="flex min-w-[140px] flex-1 items-center gap-2">
              <ProgressBar value={e.savedPct} variant={VARIANT[e.affordability]} size="sm" />
              <span className="nums shrink-0 text-[11px] text-content-subtle">
                {percent(e.savedPct * 100)} · ready {formatMonth(e.affordDate)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={onPromote}
          aria-label="Promote to goal"
          title="Promote to goal"
          className="rounded-lg p-1.5 text-content-subtle transition-colors hover:bg-brand-soft hover:text-brand"
        >
          <TargetIcon width={16} height={16} />
        </button>
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove"
          title="Remove"
          className="rounded-lg p-1.5 text-content-subtle transition-colors hover:bg-negative/10 hover:text-negative"
        >
          <TrashIcon width={16} height={16} />
        </button>
      </div>
    </li>
  );
}
