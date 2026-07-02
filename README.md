# Finance Dashboard

A single-user personal finance dashboard. At-a-glance view of where your money
is, where it's going, what's coming next, and a needs/wants wishlist for
planning purchases.

Built with **React + Vite + TypeScript**, **Tailwind CSS**, and **Recharts**.
Runs locally, seeded with realistic mock data — every component renders with
believable numbers on first load.

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
```

Other scripts:

```bash
npm run build    # type-check + production build
npm run preview  # preview the production build
npm run lint     # type-check only (tsc --noEmit)
```

## What's in v1

**Summary row** — Net worth (with sparkline), cash flow this month,
safe-to-spend (the hero number), and account balances.

**Spending** — spending by category (this month vs. last), budget progress with
pacing flags, recurring/subscription detection with monthly total, and the
largest transactions this month.

**Looking ahead** — goals with projected completion dates, savings-rate trend,
upcoming bills with a projected month-end balance, and cash runway.

**Needs & wants** — a 50/30/20 split and a wishlist with per-item affordability
(green/amber/red vs. the monthly wants allowance), save-up progress, a 30-day
cooling-off guard, reorderable priority ranking, and "promote to goal".

## Architecture (swapping in real data)

The data layer is deliberately isolated so a real bank aggregator can replace
the mock source without touching components.

```
src/
  types/index.ts        # the data model — clean, typed, swappable
  data/mockData.ts      # the ONLY file that knows the numbers are fake
  lib/finance.ts        # pure selectors (all money math lives here)
  lib/format.ts         # currency / date formatting
  store/FinanceContext  # React state + mutations (reorder, promote, etc.)
  hooks/                # theme + theme-aware chart colors
  components/           # presentational cards, grouped by section
```

- **Types first.** Everything the UI renders conforms to `FinanceData`
  (`src/types`). Implement `FinanceDataSource.load()` against a real backend and
  the rest of the app is unchanged.
- **No math in components.** All derived values (net worth, safe-to-spend,
  budgets, projections, affordability) come from pure functions in
  `src/lib/finance.ts`.
- **Mock data in one place.** `src/data/mockData.ts` generates ~3 months of
  transactions deterministically (seeded RNG) so the dashboard looks identical
  on every load.

## Notes

- Single currency (IDR / Indonesian Rupiah), single user. Mock data is built
  around an Indonesian setup — BCA, Bank Mandiri, GoPay, Bibit, and local
  merchants (Indomaret, Gojek, PLN, Tokopedia, etc.). The data model leaves room for a future
  household view but it isn't built.
- Light/dark mode (persisted), responsive down to mobile width.
- "Today" is pinned to `mockData.asOf` so all relative dates stay consistent.
