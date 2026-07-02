/**
 * Mock data layer — Indonesian edition (IDR).
 *
 * This is the ONLY file that knows the numbers are fake. It produces a
 * `FinanceData` object (the same shape a real aggregator would return), so
 * swapping in a live source later is a change here and nowhere else.
 *
 * Modeled on a Jakarta professional's setup: BCA (checking + credit card),
 * Bank Mandiri (savings), GoPay (e-wallet), Bibit (reksadana/investment), and
 * a vehicle loan. Merchants and bills are all local (Indomaret, Gojek, PLN,
 * IndiHome, Tokopedia, etc.). Amounts are whole Rupiah.
 *
 * Data is generated deterministically (seeded RNG) so the dashboard looks
 * identical on every load and every component renders with believable values.
 */

import type {
  Account,
  Category,
  FinanceData,
  FinanceDataSource,
  Goal,
  MonthlySnapshot,
  RecurringCharge,
  Settings,
  Transaction,
  UpcomingBill,
  WishlistItem,
} from '@/types';

/** Reference "today". Keeps all relative date math deterministic. */
const AS_OF = '2026-06-27';

const settings: Settings = {
  userName: 'Rangga',
  monthlyIncome: 28_000_000,
  wantsAllowance: 2_000_000,
  targetSavingsRate: 20,
  coolingOffDays: 30,
  currency: 'IDR',
};

const accounts: Account[] = [
  { id: 'acc-bca', name: 'BCA Tahapan', institution: 'BCA', type: 'checking', balance: 14_200_000, mask: '4471' },
  { id: 'acc-gopay', name: 'GoPay', institution: 'Gojek', type: 'ewallet', balance: 920_000, mask: '1287' },
  { id: 'acc-mandiri', name: 'Tabungan Mandiri', institution: 'Bank Mandiri', type: 'savings', balance: 52_000_000, mask: '8820' },
  { id: 'acc-bibit', name: 'Reksadana Bibit', institution: 'Bibit', type: 'investment', balance: 138_000_000, mask: '1192' },
  { id: 'acc-cc', name: 'BCA Mastercard', institution: 'BCA', type: 'credit', balance: -5_400_000, mask: '3310' },
  { id: 'acc-loan', name: 'Cicilan Mobil', institution: 'Mandiri Finance', type: 'loan', balance: -27_500_000, mask: '7705' },
];

const categories: Category[] = [
  // Needs
  { id: 'cat-housing', name: 'Housing', group: 'need', icon: '🏠', monthlyBudget: 5_800_000 },
  { id: 'cat-groceries', name: 'Groceries', group: 'need', icon: '🛒', monthlyBudget: 2_800_000 },
  { id: 'cat-utilities', name: 'Utilities', group: 'need', icon: '💡', monthlyBudget: 1_600_000 },
  { id: 'cat-transport', name: 'Transport', group: 'need', icon: '🚗', monthlyBudget: 1_500_000 },
  { id: 'cat-insurance', name: 'Insurance', group: 'need', icon: '🛡️', monthlyBudget: 1_300_000 },
  { id: 'cat-health', name: 'Health', group: 'need', icon: '🩺', monthlyBudget: 600_000 },
  { id: 'cat-debt', name: 'Loan Payment', group: 'need', icon: '🏦', monthlyBudget: 2_900_000 },
  // Wants
  { id: 'cat-dining', name: 'Dining', group: 'want', icon: '🍽️', monthlyBudget: 2_300_000 },
  { id: 'cat-entertainment', name: 'Entertainment', group: 'want', icon: '🎬', monthlyBudget: 800_000 },
  { id: 'cat-shopping', name: 'Shopping', group: 'want', icon: '🛍️', monthlyBudget: 1_500_000 },
  { id: 'cat-subscriptions', name: 'Subscriptions', group: 'want', icon: '🔁', monthlyBudget: 1_300_000 },
  { id: 'cat-travel', name: 'Travel', group: 'want', icon: '✈️', monthlyBudget: 1_500_000 },
  // Savings + income (excluded from spend math)
  { id: 'cat-savings', name: 'Savings', group: 'savings', icon: '💰' },
  { id: 'cat-income', name: 'Income', group: 'savings', icon: '💵' },
];

/* ----------------------------- transaction gen ---------------------------- */

/** mulberry32 — tiny deterministic PRNG. */
function makeRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = makeRng(20260627);
const between = (lo: number, hi: number) => lo + rng() * (hi - lo);
/** Round to the nearest 100 Rupiah (realistic for receipts/QRIS). */
const rp = (n: number) => Math.round(n / 100) * 100;
const pick = <T,>(arr: T[]) => arr[Math.floor(rng() * arr.length)];

const months = ['2026-04', '2026-05', '2026-06'];
const CURRENT_DAY_LIMIT = 27; // June is partial (asOf = 27th)

const transactions: Transaction[] = [];
let txSeq = 0;
function tx(t: Omit<Transaction, 'id'>) {
  transactions.push({ id: `tx-${String(++txSeq).padStart(4, '0')}`, ...t });
}
const day = (month: string, d: number) => `${month}-${String(d).padStart(2, '0')}`;
const inRange = (month: string, d: number) =>
  month !== '2026-06' || d <= CURRENT_DAY_LIMIT;

const diningMerchants = ['Kopi Kenangan', 'Janji Jiwa', 'Warteg Bahari', 'Sate Khas Senayan', 'Bakmi GM', 'Geprek Bensu', 'Es Teler 77', 'Padang Sederhana', 'Starbucks', 'McDonald’s'];
const groceryMerchants = ['Indomaret', 'Alfamart', 'Superindo', 'Ranch Market', 'Sayurbox'];
const shoppingMerchants = ['Tokopedia', 'Shopee', 'Uniqlo', 'Erafone', 'IKEA', 'Informa', 'Blibli'];
const entertainmentMerchants = ['CGV', 'Cinema XXI', 'Steam', 'tiket.com', 'Loket.com'];
const healthMerchants = ['Apotek Kimia Farma', 'Guardian', 'Halodoc', 'Watsons'];

for (const month of months) {
  const partial = month === '2026-06';

  // Income — freelance mid-month + monthly salary (gajian) on the 25th
  if (inRange(month, 10)) tx({ accountId: 'acc-bca', date: day(month, 10), description: 'Proyek Freelance', merchant: 'Klien Freelance', categoryId: 'cat-income', amount: rp(between(4_200_000, 5_000_000)), type: 'income' });
  if (inRange(month, 25)) tx({ accountId: 'acc-bca', date: day(month, 25), description: 'Gaji Bulanan', merchant: 'PT Sinar Digital Nusantara', categoryId: 'cat-income', amount: rp(between(22_800_000, 23_600_000)), type: 'income' });

  // Savings transfer (autodebit ke Mandiri)
  if (inRange(month, 2)) tx({ accountId: 'acc-mandiri', date: day(month, 2), description: 'Transfer ke Tabungan', merchant: 'Bank Mandiri', categoryId: 'cat-savings', amount: 4_000_000, type: 'transfer' });

  // Fixed needs
  if (inRange(month, 1)) tx({ accountId: 'acc-bca', date: day(month, 1), description: 'Sewa Apartemen', merchant: 'Apartemen Sudirman Park', categoryId: 'cat-housing', amount: -5_500_000, type: 'expense', recurring: true });
  if (inRange(month, 4)) tx({ accountId: 'acc-bca', date: day(month, 4), description: 'Asuransi Jiwa', merchant: 'Prudential', categoryId: 'cat-insurance', amount: -850_000, type: 'expense', recurring: true });
  if (inRange(month, 5)) tx({ accountId: 'acc-bca', date: day(month, 5), description: 'BPJS Kesehatan', merchant: 'BPJS Kesehatan', categoryId: 'cat-insurance', amount: -360_000, type: 'expense', recurring: true });
  if (inRange(month, 5)) tx({ accountId: 'acc-bca', date: day(month, 5), description: 'Internet IndiHome', merchant: 'IndiHome', categoryId: 'cat-utilities', amount: -400_000, type: 'expense', recurring: true });
  if (inRange(month, 8)) tx({ accountId: 'acc-cc', date: day(month, 8), description: 'Listrik PLN', merchant: 'PLN', categoryId: 'cat-utilities', amount: -rp(between(480_000, 780_000)), type: 'expense', recurring: true });
  if (inRange(month, 10)) tx({ accountId: 'acc-bca', date: day(month, 10), description: 'Cicilan Mobil', merchant: 'Mandiri Finance', categoryId: 'cat-debt', amount: -2_800_000, type: 'expense', recurring: true });
  if (inRange(month, 12)) tx({ accountId: 'acc-cc', date: day(month, 12), description: 'Pulsa & Paket Data', merchant: 'Telkomsel', categoryId: 'cat-utilities', amount: -150_000, type: 'expense', recurring: true });
  if (inRange(month, 18)) tx({ accountId: 'acc-bca', date: day(month, 18), description: 'Air PDAM', merchant: 'PDAM Jaya', categoryId: 'cat-utilities', amount: -185_000, type: 'expense', recurring: true });

  // Subscriptions (wants)
  if (inRange(month, 2)) tx({ accountId: 'acc-cc', date: day(month, 2), description: 'iCloud+', merchant: 'Apple', categoryId: 'cat-subscriptions', amount: -15_000, type: 'expense', recurring: true });
  if (inRange(month, 3)) tx({ accountId: 'acc-cc', date: day(month, 3), description: 'Membership Gym', merchant: 'FIT HUB', categoryId: 'cat-subscriptions', amount: -450_000, type: 'expense', recurring: true });
  if (inRange(month, 7)) tx({ accountId: 'acc-cc', date: day(month, 7), description: 'Netflix', merchant: 'Netflix', categoryId: 'cat-subscriptions', amount: -186_000, type: 'expense', recurring: true });
  if (inRange(month, 9)) tx({ accountId: 'acc-cc', date: day(month, 9), description: 'Spotify', merchant: 'Spotify', categoryId: 'cat-subscriptions', amount: -65_000, type: 'expense', recurring: true });
  if (inRange(month, 14)) tx({ accountId: 'acc-cc', date: day(month, 14), description: 'ChatGPT Plus', merchant: 'OpenAI', categoryId: 'cat-subscriptions', amount: -320_000, type: 'expense', recurring: true });
  if (inRange(month, 16)) tx({ accountId: 'acc-cc', date: day(month, 16), description: 'Disney+ Hotstar', merchant: 'Disney+ Hotstar', categoryId: 'cat-subscriptions', amount: -39_000, type: 'expense', recurring: true });
  if (inRange(month, 22)) tx({ accountId: 'acc-cc', date: day(month, 22), description: 'Vidio Platinum', merchant: 'Vidio', categoryId: 'cat-subscriptions', amount: -49_000, type: 'expense', recurring: true });

  // Groceries (~weekly) — paid via GoPay QRIS
  for (const d of [3, 10, 17, 24, 30]) {
    if (d > 28 && partial) continue;
    if (inRange(month, d)) tx({ accountId: 'acc-gopay', date: day(month, d), description: 'Belanja Bulanan', merchant: pick(groceryMerchants), categoryId: 'cat-groceries', amount: -rp(between(280_000, 850_000)), type: 'expense' });
  }

  // Dining — several per month (GoFood / dine-in)
  const diningDays = [5, 6, 11, 13, 19, 20, 23, 25, 27];
  for (const d of diningDays) {
    if (inRange(month, d) && rng() > 0.15) tx({ accountId: 'acc-gopay', date: day(month, d), description: 'Makan', merchant: pick(diningMerchants), categoryId: 'cat-dining', amount: -rp(between(28_000, 220_000)), type: 'expense' });
  }

  // Transport — bensin, Gojek/Grab, e-Toll
  if (inRange(month, 6)) tx({ accountId: 'acc-cc', date: day(month, 6), description: 'Bensin', merchant: 'Pertamina', categoryId: 'cat-transport', amount: -rp(between(180_000, 300_000)), type: 'expense' });
  if (inRange(month, 21)) tx({ accountId: 'acc-cc', date: day(month, 21), description: 'Bensin', merchant: 'Shell', categoryId: 'cat-transport', amount: -rp(between(180_000, 300_000)), type: 'expense' });
  if (inRange(month, 9)) tx({ accountId: 'acc-gopay', date: day(month, 9), description: 'Perjalanan', merchant: 'Gojek', categoryId: 'cat-transport', amount: -rp(between(60_000, 180_000)), type: 'expense' });
  if (inRange(month, 16)) tx({ accountId: 'acc-gopay', date: day(month, 16), description: 'Perjalanan', merchant: 'Grab', categoryId: 'cat-transport', amount: -rp(between(60_000, 180_000)), type: 'expense' });
  if (inRange(month, 12)) tx({ accountId: 'acc-cc', date: day(month, 12), description: 'Saldo e-Toll', merchant: 'Flazz BCA', categoryId: 'cat-transport', amount: -rp(between(80_000, 160_000)), type: 'expense' });

  // Shopping
  for (const d of [8, 22]) {
    if (inRange(month, d) && rng() > 0.25) tx({ accountId: 'acc-cc', date: day(month, d), description: 'Belanja Online', merchant: pick(shoppingMerchants), categoryId: 'cat-shopping', amount: -rp(between(150_000, 950_000)), type: 'expense' });
  }

  // Entertainment
  for (const d of [12, 26]) {
    if (inRange(month, d) && rng() > 0.3) tx({ accountId: 'acc-gopay', date: day(month, d), description: 'Hiburan', merchant: pick(entertainmentMerchants), categoryId: 'cat-entertainment', amount: -rp(between(75_000, 350_000)), type: 'expense' });
  }

  // Health — apotek / klinik
  if (inRange(month, 15) && rng() > 0.4) tx({ accountId: 'acc-gopay', date: day(month, 15), description: 'Apotek', merchant: pick(healthMerchants), categoryId: 'cat-health', amount: -rp(between(90_000, 580_000)), type: 'expense' });
}

// A couple of notable one-offs this month, for "largest transactions" interest.
tx({ accountId: 'acc-cc', date: '2026-06-12', description: 'Tiket Pesawat ke Bali (DP)', merchant: 'tiket.com', categoryId: 'cat-travel', amount: -1_500_000, type: 'expense' });
tx({ accountId: 'acc-cc', date: '2026-06-19', description: 'Meja Kerja (Standing Desk)', merchant: 'Tokopedia', categoryId: 'cat-shopping', amount: -1_850_000, type: 'expense' });

transactions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

/* ------------------------------- recurring -------------------------------- */

const recurring: RecurringCharge[] = [
  { id: 'rec-rent', merchant: 'Apartemen Sudirman Park', categoryId: 'cat-housing', amount: 5_500_000, cadence: 'monthly', monthlyAmount: 5_500_000, lastChargedDate: '2026-06-01', nextChargeDate: '2026-07-01' },
  { id: 'rec-loan', merchant: 'Mandiri Finance', categoryId: 'cat-debt', amount: 2_800_000, cadence: 'monthly', monthlyAmount: 2_800_000, lastChargedDate: '2026-06-10', nextChargeDate: '2026-07-10' },
  { id: 'rec-insurance', merchant: 'Prudential', categoryId: 'cat-insurance', amount: 850_000, cadence: 'monthly', monthlyAmount: 850_000, lastChargedDate: '2026-06-04', nextChargeDate: '2026-07-04' },
  { id: 'rec-pln', merchant: 'PLN', categoryId: 'cat-utilities', amount: 620_000, cadence: 'monthly', monthlyAmount: 620_000, lastChargedDate: '2026-06-08', nextChargeDate: '2026-07-08' },
  { id: 'rec-gym', merchant: 'FIT HUB', categoryId: 'cat-subscriptions', amount: 450_000, cadence: 'monthly', monthlyAmount: 450_000, lastChargedDate: '2026-06-03', nextChargeDate: '2026-07-03' },
  { id: 'rec-internet', merchant: 'IndiHome', categoryId: 'cat-utilities', amount: 400_000, cadence: 'monthly', monthlyAmount: 400_000, lastChargedDate: '2026-06-05', nextChargeDate: '2026-07-05' },
  { id: 'rec-bpjs', merchant: 'BPJS Kesehatan', categoryId: 'cat-insurance', amount: 360_000, cadence: 'monthly', monthlyAmount: 360_000, lastChargedDate: '2026-06-05', nextChargeDate: '2026-07-05' },
  { id: 'rec-chatgpt', merchant: 'OpenAI', categoryId: 'cat-subscriptions', amount: 320_000, cadence: 'monthly', monthlyAmount: 320_000, lastChargedDate: '2026-06-14', nextChargeDate: '2026-07-14' },
  { id: 'rec-netflix', merchant: 'Netflix', categoryId: 'cat-subscriptions', amount: 186_000, cadence: 'monthly', monthlyAmount: 186_000, lastChargedDate: '2026-06-07', nextChargeDate: '2026-07-07' },
  { id: 'rec-pdam', merchant: 'PDAM Jaya', categoryId: 'cat-utilities', amount: 185_000, cadence: 'monthly', monthlyAmount: 185_000, lastChargedDate: '2026-06-18', nextChargeDate: '2026-07-18' },
  { id: 'rec-phone', merchant: 'Telkomsel', categoryId: 'cat-utilities', amount: 150_000, cadence: 'monthly', monthlyAmount: 150_000, lastChargedDate: '2026-06-12', nextChargeDate: '2026-07-12' },
  { id: 'rec-canva', merchant: 'Canva Pro', categoryId: 'cat-subscriptions', amount: 769_000, cadence: 'yearly', monthlyAmount: Math.round(769_000 / 12), lastChargedDate: '2026-02-18', nextChargeDate: '2027-02-18' },
  { id: 'rec-spotify', merchant: 'Spotify', categoryId: 'cat-subscriptions', amount: 65_000, cadence: 'monthly', monthlyAmount: 65_000, lastChargedDate: '2026-06-09', nextChargeDate: '2026-07-09' },
  { id: 'rec-vidio', merchant: 'Vidio', categoryId: 'cat-subscriptions', amount: 49_000, cadence: 'monthly', monthlyAmount: 49_000, lastChargedDate: '2026-06-22', nextChargeDate: '2026-07-22' },
  { id: 'rec-disney', merchant: 'Disney+ Hotstar', categoryId: 'cat-subscriptions', amount: 39_000, cadence: 'monthly', monthlyAmount: 39_000, lastChargedDate: '2026-06-16', nextChargeDate: '2026-07-16' },
  { id: 'rec-icloud', merchant: 'Apple iCloud+', categoryId: 'cat-subscriptions', amount: 15_000, cadence: 'monthly', monthlyAmount: 15_000, lastChargedDate: '2026-06-02', nextChargeDate: '2026-07-02' },
];

/* --------------------------------- goals ---------------------------------- */

const goals: Goal[] = [
  { id: 'goal-emergency', name: 'Dana Darurat', kind: 'emergency', icon: '🛟', targetAmount: 72_000_000, currentAmount: 50_000_000, monthlyContribution: 1_500_000 },
  { id: 'goal-japan', name: 'Liburan ke Jepang', kind: 'vacation', icon: '✈️', targetAmount: 40_000_000, currentAmount: 16_000_000, monthlyContribution: 2_000_000, targetDate: '2027-03-01' },
  { id: 'goal-laptop', name: 'MacBook Pro Baru', kind: 'purchase', icon: '💻', targetAmount: 35_000_000, currentAmount: 20_000_000, monthlyContribution: 1_000_000 },
  { id: 'goal-home', name: 'DP Rumah', kind: 'savings', icon: '🏡', targetAmount: 300_000_000, currentAmount: 65_000_000, monthlyContribution: 1_500_000 },
];

/* -------------------------------- wishlist -------------------------------- */

const wishlist: WishlistItem[] = [
  { id: 'wish-headphones', name: 'Sony WH-1000XM6', price: 5_500_000, category: 'Elektronik', classification: 'want', priority: 'high', dateAdded: '2026-06-20', savedAmount: 1_500_000, rank: 0, notes: 'Ganti XM3 yang sudah rusak' },
  { id: 'wish-jacket', name: 'Jaket Eiger B1 Protrek', price: 1_800_000, category: 'Pakaian', classification: 'want', priority: 'medium', dateAdded: '2026-06-01', savedAmount: 800_000, rank: 1 },
  { id: 'wish-monitor', name: 'Monitor LG UltraFine 4K', price: 8_500_000, category: 'Elektronik', classification: 'want', priority: 'medium', dateAdded: '2026-05-10', savedAmount: 2_500_000, rank: 2, notes: 'Buat WFH' },
  { id: 'wish-bike', name: 'Sepeda Listrik United', price: 16_000_000, category: 'Transportasi', classification: 'need', priority: 'high', dateAdded: '2026-04-15', savedAmount: 1_500_000, rank: 3, notes: 'Hemat ongkos Gojek harian' },
  { id: 'wish-espresso', name: 'Mesin Espresso Breville', price: 6_500_000, category: 'Rumah', classification: 'want', priority: 'low', dateAdded: '2026-03-20', savedAmount: 1_500_000, rank: 4 },
  { id: 'wish-keyboard', name: 'Keychron Q1 Keyboard', price: 1_800_000, category: 'Elektronik', classification: 'want', priority: 'low', dateAdded: '2026-06-25', savedAmount: 0, rank: 5 },
  { id: 'wish-boots', name: 'Sepatu Lari Hoka', price: 1_500_000, category: 'Pakaian', classification: 'want', priority: 'medium', dateAdded: '2026-05-28', savedAmount: 400_000, rank: 6 },
];

/* ----------------------------- upcoming bills ----------------------------- */

const upcomingBills: UpcomingBill[] = [
  { id: 'bill-icloud', name: 'iCloud+', amount: 15_000, dueDate: '2026-07-02', accountId: 'acc-cc', categoryId: 'cat-subscriptions', recurring: true },
  { id: 'bill-gym', name: 'Membership Gym', amount: 450_000, dueDate: '2026-07-03', accountId: 'acc-cc', categoryId: 'cat-subscriptions', recurring: true },
  { id: 'bill-insurance', name: 'Asuransi Prudential', amount: 850_000, dueDate: '2026-07-04', accountId: 'acc-bca', categoryId: 'cat-insurance', recurring: true },
  { id: 'bill-bpjs', name: 'BPJS Kesehatan', amount: 360_000, dueDate: '2026-07-05', accountId: 'acc-bca', categoryId: 'cat-insurance', recurring: true },
  { id: 'bill-internet', name: 'Internet IndiHome', amount: 400_000, dueDate: '2026-07-05', accountId: 'acc-bca', categoryId: 'cat-utilities', recurring: true },
  { id: 'bill-netflix', name: 'Netflix', amount: 186_000, dueDate: '2026-07-07', accountId: 'acc-cc', categoryId: 'cat-subscriptions', recurring: true },
  { id: 'bill-pln', name: 'Listrik PLN', amount: 635_000, dueDate: '2026-07-08', accountId: 'acc-cc', categoryId: 'cat-utilities', recurring: true },
  { id: 'bill-spotify', name: 'Spotify', amount: 65_000, dueDate: '2026-07-09', accountId: 'acc-cc', categoryId: 'cat-subscriptions', recurring: true },
  { id: 'bill-loan', name: 'Cicilan Mobil', amount: 2_800_000, dueDate: '2026-07-10', accountId: 'acc-bca', categoryId: 'cat-debt', recurring: true },
  { id: 'bill-phone', name: 'Pulsa Telkomsel', amount: 150_000, dueDate: '2026-07-12', accountId: 'acc-cc', categoryId: 'cat-utilities', recurring: true },
  { id: 'bill-cc', name: 'Tagihan Kartu Kredit BCA', amount: 5_400_000, dueDate: '2026-07-14', accountId: 'acc-bca', categoryId: 'cat-debt', recurring: true },
  { id: 'bill-chatgpt', name: 'ChatGPT Plus', amount: 320_000, dueDate: '2026-07-14', accountId: 'acc-cc', categoryId: 'cat-subscriptions', recurring: true },
  { id: 'bill-disney', name: 'Disney+ Hotstar', amount: 39_000, dueDate: '2026-07-16', accountId: 'acc-cc', categoryId: 'cat-subscriptions', recurring: true },
  { id: 'bill-rent', name: 'Sewa Apartemen', amount: 5_500_000, dueDate: '2026-07-22', accountId: 'acc-bca', categoryId: 'cat-housing', recurring: true },
];

/* -------------------------------- history --------------------------------- */

const history: MonthlySnapshot[] = [
  { month: '2025-12-01', income: 26_800_000, expenses: 18_900_000, netWorth: 150_000_000 },
  { month: '2026-01-01', income: 28_400_000, expenses: 17_200_000, netWorth: 154_500_000 },
  { month: '2026-02-01', income: 27_500_000, expenses: 19_100_000, netWorth: 158_000_000 },
  { month: '2026-03-01', income: 29_200_000, expenses: 17_800_000, netWorth: 163_200_000 },
  { month: '2026-04-01', income: 27_800_000, expenses: 18_300_000, netWorth: 166_500_000 },
  { month: '2026-05-01', income: 28_100_000, expenses: 18_600_000, netWorth: 169_400_000 },
  { month: '2026-06-01', income: 27_900_000, expenses: 16_900_000, netWorth: 172_220_000 },
];

/* --------------------------------- export --------------------------------- */

export const mockData: FinanceData = {
  settings,
  accounts,
  categories,
  transactions,
  goals,
  wishlist,
  recurring,
  upcomingBills,
  history,
  asOf: AS_OF,
};

/** Drop-in replacement target: implement `load()` against a real backend. */
export const mockDataSource: FinanceDataSource = {
  load: () => mockData,
};
