/**
 * Derived finance calculations (selectors).
 *
 * Pure functions over `FinanceData`. Components never do money math inline - 
 * they call these so the logic is testable and consistent. Nothing here mutates.
 */

import type {
  Account,
  Category,
  FinanceData,
  Goal,
  SpendingGroup,
  Transaction,
  WishlistItem,
} from '@/types';
import { addMonths, daysBetween, monthKey, parseDate, toISO } from '@/lib/format';

/* ------------------------------- time helpers ----------------------------- */

export function currentMonthKey(data: FinanceData): string {
  return monthKey(data.asOf);
}

export function previousMonthKey(data: FinanceData): string {
  return monthKey(addMonths(`${monthKey(data.asOf)}-01`, -1));
}

function daysInMonth(mKey: string): number {
  const [y, m] = mKey.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

/** Fraction of a month elapsed as of `data.asOf` (1 for past months, 0 for future). */
export function monthElapsedFraction(data: FinanceData, mKey: string): number {
  const cur = currentMonthKey(data);
  if (mKey < cur) return 1;
  if (mKey > cur) return 0;
  const today = parseDate(data.asOf).getDate();
  return today / daysInMonth(mKey);
}

/* ------------------------------- accounts --------------------------------- */

export const isLiability = (a: Account) => a.type === 'credit' || a.type === 'loan';

export function totalAssets(data: FinanceData): number {
  return data.accounts.filter((a) => !isLiability(a)).reduce((s, a) => s + a.balance, 0);
}

export function totalLiabilities(data: FinanceData): number {
  // Stored negative; return a positive magnitude.
  return Math.abs(data.accounts.filter(isLiability).reduce((s, a) => s + a.balance, 0));
}

export function netWorth(data: FinanceData): number {
  return data.accounts.reduce((s, a) => s + a.balance, 0);
}

/** Liquid cash available (checking + e-wallet + savings). Used for runway & forecasts. */
export function liquidCash(data: FinanceData): number {
  return data.accounts
    .filter((a) => a.type === 'checking' || a.type === 'ewallet' || a.type === 'savings')
    .reduce((s, a) => s + a.balance, 0);
}

export interface AccountGroup {
  type: Account['type'];
  label: string;
  accounts: Account[];
  total: number;
}

const TYPE_LABELS: Record<Account['type'], string> = {
  checking: 'Checking',
  ewallet: 'E-Wallet',
  savings: 'Savings',
  investment: 'Investments',
  credit: 'Credit Cards',
  loan: 'Loans',
};

export function accountGroups(data: FinanceData): AccountGroup[] {
  const order: Account['type'][] = ['checking', 'ewallet', 'savings', 'investment', 'credit', 'loan'];
  return order
    .map((type) => {
      const accounts = data.accounts.filter((a) => a.type === type);
      return {
        type,
        label: TYPE_LABELS[type],
        accounts,
        total: accounts.reduce((s, a) => s + a.balance, 0),
      };
    })
    .filter((g) => g.accounts.length > 0);
}

/* ----------------------------- transactions ------------------------------- */

export function txForMonth(data: FinanceData, mKey: string): Transaction[] {
  return data.transactions.filter((t) => monthKey(t.date) === mKey);
}

/** Sum of expense outflows (positive number) for a month. Excludes transfers. */
export function totalSpending(data: FinanceData, mKey: string): number {
  return txForMonth(data, mKey)
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + Math.abs(t.amount), 0);
}

export function totalIncome(data: FinanceData, mKey: string): number {
  return txForMonth(data, mKey)
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0);
}

export interface CashFlow {
  income: number;
  expenses: number;
  net: number;
}

export function cashFlow(data: FinanceData, mKey: string): CashFlow {
  const income = totalIncome(data, mKey);
  const expenses = totalSpending(data, mKey);
  return { income, expenses, net: income - expenses };
}

export interface CategorySpend {
  category: Category;
  current: number;
  previous: number;
  delta: number;
}

/** Spending per category for `mKey` vs the prior month, sorted by current desc. */
export function spendingByCategory(data: FinanceData, mKey: string): CategorySpend[] {
  const prev = monthKey(addMonths(`${mKey}-01`, -1));
  const sumFor = (key: string, catId: string) =>
    txForMonth(data, key)
      .filter((t) => t.type === 'expense' && t.categoryId === catId)
      .reduce((s, t) => s + Math.abs(t.amount), 0);

  return data.categories
    .filter((c) => c.group === 'need' || c.group === 'want')
    .map((category) => {
      const current = sumFor(mKey, category.id);
      const previous = sumFor(prev, category.id);
      return { category, current, previous, delta: current - previous };
    })
    .filter((r) => r.current > 0 || r.previous > 0)
    .sort((a, b) => b.current - a.current);
}

/** Spending grouped into need / want / savings buckets for a month. */
export function spendingByGroup(
  data: FinanceData,
  mKey: string,
): Record<SpendingGroup, number> {
  const byId = new Map(data.categories.map((c) => [c.id, c.group]));
  const out: Record<SpendingGroup, number> = { need: 0, want: 0, savings: 0 };
  for (const t of txForMonth(data, mKey)) {
    if (t.type !== 'expense') continue;
    const group = byId.get(t.categoryId);
    if (group === 'need' || group === 'want') out[group] += Math.abs(t.amount);
  }
  return out;
}

export interface BudgetRow {
  category: Category;
  spent: number;
  budget: number;
  pctSpent: number; // 0..1+ (can exceed 1 when over)
  pace: number; // fraction of month elapsed, 0..1
  status: 'ok' | 'warning' | 'over';
}

/** Per-category budget progress with pacing flags for the given month. */
export function budgetProgress(data: FinanceData, mKey: string): BudgetRow[] {
  const pace = monthElapsedFraction(data, mKey);
  return data.categories
    .filter((c) => c.monthlyBudget && c.monthlyBudget > 0)
    .map((category) => {
      const spent = txForMonth(data, mKey)
        .filter((t) => t.type === 'expense' && t.categoryId === category.id)
        .reduce((s, t) => s + Math.abs(t.amount), 0);
      const budget = category.monthlyBudget!;
      const pctSpent = spent / budget;
      let status: BudgetRow['status'] = 'ok';
      if (spent > budget) status = 'over';
      else if (pctSpent > pace + 0.1) status = 'warning';
      return { category, spent, budget, pctSpent, pace, status };
    })
    .sort((a, b) => b.pctSpent - a.pctSpent);
}

export function largestTransactions(
  data: FinanceData,
  mKey: string,
  n = 7,
): Transaction[] {
  return txForMonth(data, mKey)
    .filter((t) => t.type === 'expense')
    .sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))
    .slice(0, n);
}

export function recurringMonthlyTotal(data: FinanceData): number {
  return data.recurring.reduce((s, r) => s + r.monthlyAmount, 0);
}

/* ------------------------------ safe to spend ----------------------------- */

export interface SafeToSpend {
  income: number;
  bills: number;
  savings: number;
  spentSoFar: number;
  safe: number;
}

/**
 * The amount truly free to spend this month, after committed bills, planned
 * savings/goal contributions, and discretionary money already spent.
 *
 *   safe = income − recurring bills − goal contributions − non-bill spend so far
 */
export function safeToSpend(data: FinanceData): SafeToSpend {
  const income = data.settings.monthlyIncome;
  const bills = recurringMonthlyTotal(data);
  const savings = data.goals.reduce((s, g) => s + g.monthlyContribution, 0);
  const mKey = currentMonthKey(data);
  const spentSoFar = txForMonth(data, mKey)
    .filter((t) => t.type === 'expense' && !t.recurring)
    .reduce((s, t) => s + Math.abs(t.amount), 0);
  return { income, bills, savings, spentSoFar, safe: income - bills - savings - spentSoFar };
}

/* ------------------------------ savings rate ------------------------------ */

export interface SavingsRatePoint {
  month: string;
  rate: number; // percent
}

export function savingsRateTrend(data: FinanceData): SavingsRatePoint[] {
  return data.history.map((h) => ({
    month: h.month,
    rate: h.income > 0 ? ((h.income - h.expenses) / h.income) * 100 : 0,
  }));
}

export function currentSavingsRate(data: FinanceData): number {
  const points = savingsRateTrend(data);
  return points.length ? points[points.length - 1].rate : 0;
}

/** Average monthly expenses over trailing history (for runway). */
export function avgMonthlyExpenses(data: FinanceData): number {
  if (!data.history.length) return totalSpending(data, currentMonthKey(data));
  return data.history.reduce((s, h) => s + h.expenses, 0) / data.history.length;
}

/** Months of expenses that liquid savings would cover. */
export function cashRunwayMonths(data: FinanceData): number {
  const burn = avgMonthlyExpenses(data);
  return burn > 0 ? liquidCash(data) / burn : 0;
}

/* --------------------------------- goals ---------------------------------- */

export interface GoalProjection {
  goal: Goal;
  pct: number; // 0..1
  remaining: number;
  monthsRemaining: number | null; // null when no contribution
  projectedDate: string | null;
  /** True when a targetDate exists and the projection misses it. */
  behind: boolean;
}

export function goalProjection(data: FinanceData, goal: Goal): GoalProjection {
  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
  const pct = goal.targetAmount > 0 ? goal.currentAmount / goal.targetAmount : 1;
  let monthsRemaining: number | null = null;
  let projectedDate: string | null = null;
  if (remaining <= 0) {
    monthsRemaining = 0;
    projectedDate = data.asOf;
  } else if (goal.monthlyContribution > 0) {
    monthsRemaining = Math.ceil(remaining / goal.monthlyContribution);
    projectedDate = addMonths(data.asOf, monthsRemaining);
  }
  const behind =
    !!goal.targetDate && !!projectedDate && projectedDate > goal.targetDate;
  return { goal, pct, remaining, monthsRemaining, projectedDate, behind };
}

export function goalProjections(data: FinanceData): GoalProjection[] {
  return data.goals.map((g) => goalProjection(data, g));
}

/* ----------------------------- upcoming bills ----------------------------- */

/** Bills due within `days` of asOf, plus a projected liquid-cash balance. */
export function upcomingBills(data: FinanceData, days = 28) {
  const horizon = toISO(parseDate(data.asOf));
  const bills = data.upcomingBills
    .filter((b) => {
      const d = daysBetween(data.asOf, b.dueDate);
      return d >= 0 && d <= days;
    })
    .sort((a, b) => (a.dueDate < b.dueDate ? -1 : 1));
  const total = bills.reduce((s, b) => s + b.amount, 0);

  // Project month-end liquid balance: today's cash − bills due before month end.
  const monthEnd = `${currentMonthKey(data)}-${daysInMonth(currentMonthKey(data))}`;
  const billsBeforeMonthEnd = bills
    .filter((b) => b.dueDate <= monthEnd)
    .reduce((s, b) => s + b.amount, 0);
  // Add any remaining paycheck still expected this month.
  const remainingIncome = data.transactions
    .filter(
      (t) =>
        t.type === 'income' &&
        monthKey(t.date) === currentMonthKey(data) &&
        t.date > data.asOf,
    )
    .reduce((s, t) => s + t.amount, 0);

  return {
    horizon,
    bills,
    total,
    projectedMonthEndBalance: liquidCash(data) + remainingIncome - billsBeforeMonthEnd,
  };
}

/* -------------------------------- wishlist -------------------------------- */

export type Affordability = 'green' | 'amber' | 'red';

export interface WishlistEval {
  item: WishlistItem;
  /** Net price still to fund (price − already saved). */
  remaining: number;
  /** green = fits this month's wants allowance; amber = eats into savings;
   *  red = exceeds a full month of savings capacity (would derail a goal). */
  affordability: Affordability;
  /** Days since the item was added. */
  ageDays: number;
  /** True until the cooling-off period elapses. */
  coolingOff: boolean;
  /** Days left in the cooling-off period (0 once ready). */
  coolingOffDaysLeft: number;
  /** Day the cooling-off period ends. */
  readyDate: string;
  /** Save-up progress 0..1 toward the full price. */
  savedPct: number;
  /** Months to fully fund from the wants allowance (for save-up ETA). */
  monthsToAfford: number;
  /** Projected date the item is fully funded from the allowance. */
  affordDate: string;
}

/**
 * Evaluate every wishlist item against the monthly wants allowance and the
 * cooling-off rule. Returns items in user-defined rank order.
 */
export function evaluateWishlist(data: FinanceData): WishlistEval[] {
  const allowance = data.settings.wantsAllowance;
  // Monthly savings capacity = goal contributions; spending beyond the wants
  // allowance bites into this, which is what flips an item to "red".
  const savingsCapacity = data.goals.reduce((s, g) => s + g.monthlyContribution, 0);

  return [...data.wishlist]
    .sort((a, b) => a.rank - b.rank)
    .map((item) => {
      const remaining = Math.max(0, item.price - item.savedAmount);
      const ageDays = daysBetween(item.dateAdded, data.asOf);
      const coolingOff = ageDays < data.settings.coolingOffDays;
      const coolingOffDaysLeft = Math.max(0, data.settings.coolingOffDays - ageDays);
      const readyDate = toISO(
        new Date(
          parseDate(item.dateAdded).getTime() +
            data.settings.coolingOffDays * 86_400_000,
        ),
      );
      const savedPct = item.price > 0 ? Math.min(1, item.savedAmount / item.price) : 1;
      const monthsToAfford = allowance > 0 ? Math.ceil(remaining / allowance) : Infinity;
      const affordDate = addMonths(data.asOf, monthsToAfford);

      let affordability: Affordability;
      if (remaining <= allowance) affordability = 'green';
      else if (remaining <= allowance + savingsCapacity) affordability = 'amber';
      else affordability = 'red';

      return {
        item,
        remaining,
        affordability,
        ageDays,
        coolingOff,
        coolingOffDaysLeft,
        readyDate,
        savedPct,
        monthsToAfford,
        affordDate,
      };
    });
}

/** Next item to fund: highest-ranked item that's past cooling-off. */
export function nextToFund(evals: WishlistEval[]): WishlistEval | undefined {
  return evals.find((e) => !e.coolingOff) ?? evals[0];
}

/* ------------------------------ 50/30/20 view ----------------------------- */

export interface BudgetFramework {
  monthSource: string;
  income: number;
  needs: number;
  wants: number;
  savings: number;
  needsPct: number;
  wantsPct: number;
  savingsPct: number;
}

/**
 * 50/30/20 breakdown from the most recent complete month (current month is
 * partial, so it understates). Savings = income not spent on needs or wants.
 */
export function budgetFramework(data: FinanceData): BudgetFramework {
  const mKey = previousMonthKey(data);
  const groups = spendingByGroup(data, mKey);
  const income = totalIncome(data, mKey) || data.settings.monthlyIncome;
  const needs = groups.need;
  const wants = groups.want;
  const savings = Math.max(0, income - needs - wants);
  return {
    monthSource: mKey,
    income,
    needs,
    wants,
    savings,
    needsPct: (needs / income) * 100,
    wantsPct: (wants / income) * 100,
    savingsPct: (savings / income) * 100,
  };
}

/* ------------------------------- lookups ---------------------------------- */

export function categoryMap(data: FinanceData): Map<string, Category> {
  return new Map(data.categories.map((c) => [c.id, c]));
}

export function accountMap(data: FinanceData): Map<string, Account> {
  return new Map(data.accounts.map((a) => [a.id, a]));
}
