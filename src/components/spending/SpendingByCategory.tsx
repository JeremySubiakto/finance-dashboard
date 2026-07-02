import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFinance } from '@/store/FinanceContext';
import { Card } from '@/components/ui/Card';
import { ChartTooltip } from '@/components/ui/ChartTooltip';
import { useThemeColors } from '@/hooks/useThemeColors';
import { moneyCompact, money } from '@/lib/format';
import { currentMonthKey, spendingByCategory } from '@/lib/finance';

export function SpendingByCategory() {
  const { data } = useFinance();
  const c = useThemeColors();
  const rows = spendingByCategory(data, currentMonthKey(data)).slice(0, 8);

  const chartData = rows.map((r) => ({
    label: `${r.category.icon} ${r.category.name}`,
    current: Math.round(r.current),
    previous: Math.round(r.previous),
  }));

  return (
    <Card
      title="Spending by category"
      subtitle="This month to date vs. last month"
      action={
        <div className="flex items-center gap-3 text-xs text-content-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: c.brand }} /> This
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: c.textSubtle }} /> Last
          </span>
        </div>
      }
    >
      <div style={{ width: '100%', height: chartData.length * 42 + 24 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 0, right: 12, bottom: 0, left: 0 }}
            barCategoryGap={10}
          >
            <CartesianGrid horizontal={false} stroke={c.border} strokeDasharray="3 3" />
            <XAxis
              type="number"
              tickFormatter={moneyCompact}
              tick={{ fill: c.textSubtle, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={120}
              tick={{ fill: c.textMuted, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: c.surface2, opacity: 0.5 }}
              content={<ChartTooltip formatter={money} />}
            />
            <Bar dataKey="previous" name="Last month" fill={c.textSubtle} radius={[0, 4, 4, 0]} barSize={9} />
            <Bar dataKey="current" name="This month" fill={c.brand} radius={[0, 4, 4, 0]} barSize={9} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
