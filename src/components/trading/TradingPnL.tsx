import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { money, percentSigned } from '@/lib/format';

/**
 * Live trading portfolio PnL card.
 *
 * Reads the portfolio saved by the Trading dashboard (localStorage key
 * `subiakto:portfolio`) and marks it to market via the TradingView scanner.
 * On jeremysubiakto.github.io both dashboards share the same origin, so the
 * portfolio entered on the Trading side shows up here automatically.
 *
 * This card is intentionally isolated from the mock FinanceData layer — it is
 * the one component that shows *real* live data.
 */

interface Position {
  id: string;
  sym: string;
  qty: number;
  entry: number;
}

interface Row extends Position {
  price: number;
  valueIDR: number;
  pnlIDR: number;
  pnlPct: number;
}

interface PnLState {
  status: 'loading' | 'empty' | 'ready' | 'error';
  rows: Row[];
  totalIDR: number;
  pnlIDR: number;
  pnlPct: number;
}

const PF_KEY = 'subiakto:portfolio';
const SCAN_COLS = ['close', 'change'];

const onPages = typeof location !== 'undefined' && location.hostname.endsWith('github.io');
export const TRADING_URL = onPages ? '/trading-dashboard/' : 'http://localhost:8779/';

function loadPositions(): Position[] {
  try {
    const pf = JSON.parse(localStorage.getItem(PF_KEY) ?? 'null');
    return Array.isArray(pf?.positions) ? pf.positions : [];
  } catch {
    return [];
  }
}

const isIDX = (sym: string) => sym.startsWith('IDX:');
const shortSym = (sym: string) => sym.split(':').pop()?.replace(/USDT$|USDC$/, '') ?? sym;

async function fetchQuotes(tickers: string[]): Promise<Map<string, number>> {
  const r = await fetch('https://scanner.tradingview.com/global/scan', {
    method: 'POST',
    body: JSON.stringify({ symbols: { tickers }, columns: SCAN_COLS }),
  });
  if (!r.ok) throw new Error(`scanner HTTP ${r.status}`);
  const j = (await r.json()) as { data?: { s: string; d: (number | null)[] }[] };
  const map = new Map<string, number>();
  for (const row of j.data ?? []) {
    if (row.d[0] != null) map.set(row.s, row.d[0]);
  }
  return map;
}

export function TradingPnL() {
  const [state, setState] = useState<PnLState>({
    status: 'loading',
    rows: [],
    totalIDR: 0,
    pnlIDR: 0,
    pnlPct: 0,
  });

  useEffect(() => {
    let alive = true;

    async function refresh() {
      const positions = loadPositions();
      if (positions.length === 0) {
        if (alive) setState((s) => ({ ...s, status: 'empty' }));
        return;
      }
      try {
        const tickers = [...new Set([...positions.map((p) => p.sym), 'FX_IDC:USDIDR'])];
        const quotes = await fetchQuotes(tickers);
        const usdidr = quotes.get('FX_IDC:USDIDR') ?? 0;
        let totalIDR = 0;
        let costIDR = 0;
        const rows: Row[] = [];
        for (const p of positions) {
          const price = quotes.get(p.sym);
          const fx = isIDX(p.sym) ? 1 : usdidr;
          if (price == null || !fx) continue;
          const valueIDR = p.qty * price * fx;
          const cost = p.qty * p.entry * fx;
          rows.push({
            ...p,
            price,
            valueIDR,
            pnlIDR: valueIDR - cost,
            pnlPct: cost ? ((valueIDR - cost) / cost) * 100 : 0,
          });
          totalIDR += valueIDR;
          costIDR += cost;
        }
        rows.sort((a, b) => b.valueIDR - a.valueIDR);
        if (alive) {
          setState({
            status: 'ready',
            rows,
            totalIDR,
            pnlIDR: totalIDR - costIDR,
            pnlPct: costIDR ? ((totalIDR - costIDR) / costIDR) * 100 : 0,
          });
        }
      } catch {
        if (alive) setState((s) => ({ ...s, status: 'error' }));
      }
    }

    refresh();
    const t = setInterval(refresh, 90_000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  return (
    <Card
      title="Trading portfolio"
      subtitle="Live PnL · marks to market every 90s"
      action={
        <a
          href={TRADING_URL}
          className="btn"
          target={onPages ? undefined : '_blank'}
          rel="noopener"
        >
          Open Trading →
        </a>
      }
    >
      {state.status === 'loading' && (
        <p className="py-6 text-center text-sm text-content-subtle">Loading live prices…</p>
      )}

      {state.status === 'error' && (
        <p className="py-6 text-center text-sm text-content-subtle">
          Could not reach live market data. Check your connection.
        </p>
      )}

      {state.status === 'empty' && (
        <div className="py-4 text-sm leading-relaxed text-content-muted">
          <p>
            No trading positions tracked yet. Add what you own in the{' '}
            <a href={TRADING_URL} className="font-semibold text-brand hover:underline">
              Trading dashboard
            </a>{' '}
            (“My portfolio”) and your live profit &amp; loss will appear here.
          </p>
          {!onPages && (
            <p className="mt-2 text-xs text-content-subtle">
              Note: locally the two dashboards run on different ports, so the portfolio is shared
              only on the live site (jeremysubiakto.github.io).
            </p>
          )}
        </div>
      )}

      {state.status === 'ready' && (
        <>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="stat">{money(state.totalIDR)}</span>
            <span
              className={`chip nums ${
                state.pnlIDR >= 0 ? 'bg-positive/10 text-positive' : 'bg-negative/10 text-negative'
              }`}
            >
              {state.pnlIDR >= 0 ? '+' : '−'}
              {money(Math.abs(state.pnlIDR))} ({percentSigned(state.pnlPct, 1)})
            </span>
          </div>
          <ul className="mt-4 space-y-2">
            {state.rows.slice(0, 5).map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="font-medium text-content">{shortSym(r.sym)}</span>
                <span className="nums text-content-muted">{money(r.valueIDR)}</span>
                <span
                  className={`nums w-24 text-right font-semibold ${
                    r.pnlIDR >= 0 ? 'text-positive' : 'text-negative'
                  }`}
                >
                  {percentSigned(r.pnlPct, 1)}
                </span>
              </li>
            ))}
          </ul>
          {state.rows.length > 5 && (
            <p className="mt-2 text-xs text-content-subtle">
              +{state.rows.length - 5} more in the Trading dashboard
            </p>
          )}
        </>
      )}
    </Card>
  );
}
