'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine, Cell } from 'recharts';

interface WaterfallItem {
  name: string;
  value: number;
  fill: string;
}

interface ProfitabilityChartProps {
  title: string;
  revenue: number;
  costOfFunds: number;
  operatingCost: number;
  riskCost: number;
  netIncome: number;
  height?: number;
}

export function ProfitabilityWaterfall({ title, revenue, costOfFunds, operatingCost, riskCost, netIncome, height = 350 }: ProfitabilityChartProps) {
  const data: WaterfallItem[] = [
    { name: 'Revenue', value: revenue, fill: 'hsl(215, 70%, 55%)' },
    { name: 'Cost of Funds', value: -costOfFunds, fill: 'hsl(0, 65%, 55%)' },
    { name: 'Operating Cost', value: -operatingCost, fill: 'hsl(25, 75%, 55%)' },
    { name: 'Risk Cost', value: -riskCost, fill: 'hsl(45, 80%, 55%)' },
    { name: 'Net Income', value: netIncome, fill: 'hsl(150, 60%, 45%)' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          <BarChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
              formatter={(value?: number) => [`₹${Math.abs(value ?? 0).toFixed(1)}M`, '']}
            />
            <ReferenceLine y={0} stroke="hsl(var(--border))" />
            <Bar dataKey="value" name="Amount (₹M)">
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} radius={[4, 4, 0, 0] as unknown as number} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}