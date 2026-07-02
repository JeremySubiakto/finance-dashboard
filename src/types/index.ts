/**
 * Core data model for the finance dashboard.
 *
 * Everything the UI renders is derived from these shapes. The mock data layer
 * (`src/data`) produces them today; a real aggregator (Plaid, MX, etc.) can be
 * swapped in later by implementing the same `FinanceDataSource` contract without
 * touching any component.
 *
 * Money is represented as a plain `number` of whole currency units (IDR Rupiah;
 * Rupiah has no cents in practice). Single currency by design (see non-goals).
 */

export type ISODate = string; // 'YYYY-MM-DD'

export type AccountType =
  | 'checking'
  | 'ewallet' // GoPay, OVO, ShopeePay, etc.
  | 'savings'
  | 'credit'
  | 'investment'
  | 'loan';

export interface Account {
  id: string;
  name: string;
  institution: string;
  type: AccountType;
  /** Current balance. Liabilities (credit, loan) are stored as negative numbers. */
  balance: number;
  /** Last 4 of the account number, for display only. */
  mask?: string;
}

/** Top-level budgeting buckets that map onto the 50/30/20 framework. */
export type SpendingGroup = 'need' | 'want' | 'savings';

export interface Category {
  id: string;
  name: string;
  group: SpendingGroup;
  /** Emoji used as a lightweight icon in lists. */
  icon: string;
  /** Monthly budget ceiling for this category, if budgeted. */
  monthlyBudget?: number;
}

export type TransactionType = 'income' | 'expense' | 'transfer';

export interface Transaction {
  id: string;
  accountId: string;
  date: ISODate;
  /** Human-readable payee / description. */
  description: string;
  merchant: string;
  categoryId: string;
  /**
   * Positive = money in (income), negative = money out (expense).
   * Transfers net to zero across accounts and are excluded from cash-flow math.
   */
  amount: number;
  type: TransactionType;
  /** True when this charge is part of a detected recurring series. */
  recurring?: boolean;
}

export type GoalKind = 'emergency' | 'savings' | 'vacation' | 'purchase' | 'debt';

export interface Goal {
  id: string;
  name: string;
  kind: GoalKind;
  icon: string;
  targetAmount: number;
  currentAmount: number;
  /** Planned monthly contribution toward this goal. */
  monthlyContribution: number;
  /** Optional hard deadline the user is aiming for. */
  targetDate?: ISODate;
}

export type Priority = 'high' | 'medium' | 'low';

export interface WishlistItem {
  id: string;
  name: string;
  price: number;
  /** Free-text shopping category (e.g. 'Electronics'). */
  category: string;
  /** Whether the user considers this a need or a want. */
  classification: 'need' | 'want';
  priority: Priority;
  dateAdded: ISODate;
  /** Amount already set aside toward this item (for save-up tracking). */
  savedAmount: number;
  /** Manual ordering for the priority ranking (lower = higher in the list). */
  rank: number;
  notes?: string;
}

/** A recurring charge series, detected from transaction history. */
export interface RecurringCharge {
  id: string;
  merchant: string;
  categoryId: string;
  /** Typical amount per billing cycle (absolute value). */
  amount: number;
  cadence: 'monthly' | 'yearly' | 'weekly';
  /** Normalized monthly cost (yearly / 12, weekly * 52 / 12). */
  monthlyAmount: number;
  lastChargedDate: ISODate;
  nextChargeDate: ISODate;
}

export interface UpcomingBill {
  id: string;
  name: string;
  amount: number;
  dueDate: ISODate;
  accountId: string;
  categoryId: string;
  /** True if it's a recurring/subscription bill vs. a one-off. */
  recurring: boolean;
}

/** User-controlled knobs that drive planning math. */
export interface Settings {
  /** Display name for the header greeting. */
  userName: string;
  /** Smoothed monthly take-home income used for ratios & 50/30/20. */
  monthlyIncome: number;
  /**
   * Dedicated monthly allowance for "wants". Drives wishlist affordability
   * colors — wants are funded from this, not from leftover money.
   */
  wantsAllowance: number;
  /** Target % of income to save each month (used for safe-to-spend). */
  targetSavingsRate: number;
  /** Days a wishlist item must "cool off" before it's ready to buy. */
  coolingOffDays: number;
  currency: string;
}

/** A single month of history used for trend lines. */
export interface MonthlySnapshot {
  /** First day of the month, 'YYYY-MM-01'. */
  month: ISODate;
  income: number;
  expenses: number;
  /** Net worth at month end. */
  netWorth: number;
}

/**
 * The full dataset the dashboard renders. A real data source returns this same
 * shape — see `FinanceDataSource`.
 */
export interface FinanceData {
  settings: Settings;
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  goals: Goal[];
  wishlist: WishlistItem[];
  recurring: RecurringCharge[];
  upcomingBills: UpcomingBill[];
  /** Trailing monthly history (oldest → newest) for sparklines & trends. */
  history: MonthlySnapshot[];
  /** Reference "today" so mock data and derived math stay deterministic. */
  asOf: ISODate;
}

/**
 * Contract a real backend implements to replace the mock layer. v1 only needs
 * `load`; mutations are handled in React state for now (see store).
 */
export interface FinanceDataSource {
  load(): Promise<FinanceData> | FinanceData;
}
