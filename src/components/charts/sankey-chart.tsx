'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CHART_COLORS } from '@/lib/chart-theme';
import { useChartTheme } from '@/hooks/use-chart-theme';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

interface SankeyChartProps {
  title: string;
  revenue: number;
  costOfFunds: number;
  operatingCost: number;
  riskCost: number;
  netIncome: number;
  height?: number;
}

export function SankeyChart({ title, revenue, costOfFunds, operatingCost, riskCost, netIncome, height = 320 }: SankeyChartProps) {
  const t = useChartTheme();

  const nodes = [
    { name: 'Revenue', itemStyle: { color: CHART_COLORS.revenue.base } },
    { name: 'Cost of Funds', itemStyle: { color: CHART_COLORS.costOfFunds.base } },
    { name: 'Operating Cost', itemStyle: { color: CHART_COLORS.opCost.base } },
    { name: 'Risk Cost', itemStyle: { color: CHART_COLORS.riskCost.base } },
    { name: 'Net Income', itemStyle: { color: CHART_COLORS.netIncome.base } },
  ];

  const links = [
    { source: 'Revenue', target: 'Cost of Funds', value: costOfFunds },
    { source: 'Revenue', target: 'Operating Cost', value: operatingCost },
    { source: 'Revenue', target: 'Risk Cost', value: riskCost },
    { source: 'Revenue', target: 'Net Income', value: netIncome },
  ];

  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      triggerOn: 'mousemove',
      backgroundColor: t.tooltip.backgroundColor,
      borderColor: t.tooltip.borderColor,
      borderWidth: 1,
      textStyle: t.tooltip.textStyle,
      formatter: (params: unknown) => {
        const p = params as { data?: { source?: string; target?: string; value?: number }; name?: string; value?: number };
        if (p.data?.source) {
          return `<div style="font-weight:600">${p.data.source} → ${p.data.target}</div>
            <div style="font-size:15px;margin-top:4px">₹${p.data.value?.toFixed(1)}M</div>`;
        }
        return `<div style="font-weight:600">${p.name}</div>
          <div style="font-size:15px;margin-top:4px">₹${p.value?.toFixed(1)}M</div>`;
      },
    },
    series: [{
      type: 'sankey',
      emphasis: { focus: 'adjacency' },
      nodeAlign: 'left',
      nodeGap: 16,
      nodeWidth: 20,
      data: nodes,
      links,
      label: {
        show: true,
        color: t.labelColor,
        fontSize: 12,
        fontWeight: 600,
        formatter: (params: unknown) => {
          const p = params as { name: string; value: number };
          return `${p.name}\n₹${p.value.toFixed(0)}M`;
        },
      },
      lineStyle: {
        color: 'gradient',
        curveness: 0.5,
        opacity: 0.35,
      },
      itemStyle: {
        borderWidth: 0,
        borderRadius: 3,
      },
    }],
    animationDuration: 1200,
    animationEasing: 'cubicOut',
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ReactECharts option={option} style={{ height }} notMerge lazyUpdate />
      </CardContent>
    </Card>
  );
}
