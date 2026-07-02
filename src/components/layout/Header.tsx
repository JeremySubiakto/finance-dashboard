import { useFinance } from '@/store/FinanceContext';
import { useTheme } from '@/hooks/useTheme';
import { formatFullDate } from '@/lib/format';
import { MoonIcon, SunIcon } from '@/components/ui/icons';
import { TRADING_URL } from '@/components/trading/TradingPnL';

export function Header() {
  const { data } = useFinance();
  const { theme, toggle } = useTheme();

  return (
    <header className="mb-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-lg font-bold text-white shadow-sm">
          $
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-content">
            Hi, {data.settings.userName}
          </h1>
          <p className="text-sm text-content-muted">
            Here&rsquo;s where your money stands · {formatFullDate(data.asOf)}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <a href={TRADING_URL} className="btn h-10" rel="noopener">
          📈 Trading
        </a>
        <button
          type="button"
          onClick={toggle}
          className="btn h-10 w-10 !px-0"
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>
    </header>
  );
}
