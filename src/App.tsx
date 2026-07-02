import { FinanceProvider } from '@/store/FinanceContext';
import { Header } from '@/components/layout/Header';
import { Section } from '@/components/layout/Section';

import { NetWorthCard } from '@/components/summary/NetWorthCard';
import { CashFlowCard } from '@/components/summary/CashFlowCard';
import { SafeToSpendCard } from '@/components/summary/SafeToSpendCard';
import { AccountBalancesCard } from '@/components/summary/AccountBalancesCard';

import { SpendingByCategory } from '@/components/spending/SpendingByCategory';
import { BudgetProgress } from '@/components/spending/BudgetProgress';
import { RecurringCharges } from '@/components/spending/RecurringCharges';
import { LargestTransactions } from '@/components/spending/LargestTransactions';

import { Goals } from '@/components/forward/Goals';
import { SavingsRate } from '@/components/forward/SavingsRate';
import { UpcomingBills } from '@/components/forward/UpcomingBills';
import { CashRunway } from '@/components/forward/CashRunway';

import { NeedsWantsSplit } from '@/components/wishlist/NeedsWantsSplit';
import { Wishlist } from '@/components/wishlist/Wishlist';

import { TradingPnL } from '@/components/trading/TradingPnL';

export default function App() {
  return (
    <FinanceProvider>
      <div className="min-h-screen bg-bg">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Header />

          {/* Summary row — glanceable hero metrics */}
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <NetWorthCard />
            <CashFlowCard />
            <SafeToSpendCard />
            <AccountBalancesCard />
          </div>

          <Section title="Trading" className="grid grid-cols-1 gap-4">
            <TradingPnL />
          </Section>

          <Section
            title="Spending"
            className="grid grid-cols-1 gap-4 lg:grid-cols-3"
          >
            <div className="lg:col-span-2">
              <SpendingByCategory />
            </div>
            <RecurringCharges />
            <div className="lg:col-span-2">
              <BudgetProgress />
            </div>
            <LargestTransactions />
          </Section>

          <Section
            title="Looking ahead"
            className="grid grid-cols-1 gap-4 lg:grid-cols-3"
          >
            <div className="lg:col-span-2">
              <Goals />
            </div>
            <UpcomingBills />
            <div className="lg:col-span-2">
              <SavingsRate />
            </div>
            <CashRunway />
          </Section>

          <Section
            title="Needs & wants"
            className="grid grid-cols-1 gap-4 lg:grid-cols-3"
          >
            <NeedsWantsSplit />
            <div className="lg:col-span-2">
              <Wishlist />
            </div>
          </Section>

          <footer className="mt-10 pb-6 text-center text-xs text-content-subtle">
            Data contoh · semua angka ilustrasi · single-user · IDR
          </footer>
        </div>
      </div>
    </FinanceProvider>
  );
}
