# Finance Dashboard

A personal finance dashboard in rupiah: net worth, spending, bills, savings goals and a wishlist that tells you what you can afford this month. All the numbers in it are made up.

Live: https://jeremysubiakto.github.io/finance-dashboard/

The trading card reads the portfolio you saved in my [trading dashboard](https://jeremysubiakto.github.io/trading-dashboard/), if you use both in the same browser.

## Run it

```sh
npm install
npm run dev
```

Then open http://localhost:5173

It's React and TypeScript with Vite, Tailwind and Recharts. The sample data is in `src/data/mockData.ts` and the math is in `src/lib/finance.ts`. To use your own numbers, replace the sample data and keep the same shape as `src/types/index.ts`.
