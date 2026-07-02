import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFinance } from '@/store/FinanceContext';
import { Card } from '@/components/ui/Card';
import { Delta } from '@/components/ui/Delta';
import { ChartTooltip } from '@/components/ui/ChartTooltip';
import { useThemeColors } from '@/hooks/useThemeColors';
import { formatMonthShort, percent } from '@/lib/format';
import { currentSavingsRate, savingsRateTrend } from '@/lib/finance';

export function SavingsRate() {
  const { data } = useFinance();
  const c = useThemeColors();
  const trend = savingsRateTrend(data);
  const current = currentSavingsRate(data);
  const prev = trend.length > 1 ? trend[trend.length - 2].rate : current;
  const target = data.settings.targetSavingsRate;

  const chartData = trend.map((p) => ({
    month: formatMonthShort(p.month),
    rate: Math.round(p.rate * 10) / 10,
  }));

  return (
    <Card
      title="Savings rate"
      subtitle={`Target ${percent(target)}`}
      action={<Delta value={current - prev} format={(n) => percent(n, 1)} />}
    >
      <div className="flex items-baseline gap-2">
        <span className="stat">{percent(current)}</span>
        <span className="text-sm text-content-subtle">of income saved</span>
      </div>
      <div className="mt-3" style={{ width: '100%', height: 140 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 6, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke={c.border} strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              tick={{ fill: c.textSubtle, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tickFormatter={(v) => `${Math.round(v)}%`}
              tick={{ fill: c.textSubtle, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={38}
              domain={['dataMin - 5', 'dataMax + 5']}
            />
            <ReferenceLine y={target} stroke={c.textSubtle} strokeDasharray="4 4" />
            <Tooltip
              cursor={{ stroke: c.border }}
              content={<ChartTooltip formatter={(n) => percent(n, 1)} hideName />}
            />
            <Line
              type="monotone"
              dataKey="rate"
              name="Savings rate"
              stroke={c.brand}
              strokeWidth={2.5}
              dot={{ r: 3, fill: c.brand, strokeWidth: 0 }}
              activeDot={{ r: 5 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
