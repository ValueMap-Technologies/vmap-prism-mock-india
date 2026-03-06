'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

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
  // Waterfall: use stacked bars with transparent base
  const categories = ['Revenue', 'Cost of Funds', 'Operating Cost', 'Risk Cost', 'Net Income'];
  const runningTotal = [
    0,                                          // Revenue starts at 0
    revenue - costOfFunds,                      // after CoF deduction, base for next
    revenue - costOfFunds - operatingCost,       // after OpCost
    revenue - costOfFunds - operatingCost - riskCost, // after RiskCost = netIncome
    0,                                          // Net Income starts at 0
  ];

  // Transparent base (invisible portion)
  const baseData = [0, runningTotal[1], runningTotal[2], runningTotal[3], 0];
  // Visible bar portion
  const barData = [revenue, costOfFunds, operatingCost, riskCost, netIncome];
  const colors = ['#3b82f6', '#ef4444', '#f97316', '#eab308', '#10b981'];
  const gradientColors = [
    ['#3b82f6', '#60a5fa'],
    ['#ef4444', '#f87171'],
    ['#f97316', '#fb923c'],
    ['#eab308', '#facc15'],
    ['#10b981', '#34d399'],
  ];

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(255,255,255,0.95)',
      borderColor: '#e5e7eb',
      borderWidth: 1,
      textStyle: { color: '#374151', fontSize: 13 },
      formatter: (params: unknown) => {
        const items = params as Array<{ seriesIndex: number; axisValue: string; value: number }>;
        const visibleItem = items.find((i) => i.seriesIndex === 1);
        if (!visibleItem) return '';
        const idx = categories.indexOf(visibleItem.axisValue);
        const isDeduction = idx >= 1 && idx <= 3;
        return `<div style="font-weight:600;margin-bottom:4px">${visibleItem.axisValue}</div>
          <div style="font-size:15px;font-weight:600;color:${colors[idx]}">
            ${isDeduction ? '-' : ''}₹${visibleItem.value.toFixed(1)}M
          </div>`;
      },
    },
    grid: {
      top: 20,
      left: 10,
      right: 16,
      bottom: 10,
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: categories,
      axisLine: { lineStyle: { color: '#e5e7eb' } },
      axisTick: { show: false },
      axisLabel: { color: '#6b7280', fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: '#f3f4f6', type: 'dashed' } },
      axisLabel: { color: '#9ca3af', fontSize: 11, formatter: '₹{value}M' },
    },
    series: [
      {
        name: 'Base',
        type: 'bar',
        stack: 'waterfall',
        silent: true,
        itemStyle: { color: 'transparent' },
        emphasis: { itemStyle: { color: 'transparent' } },
        data: baseData,
      },
      {
        name: 'Amount',
        type: 'bar',
        stack: 'waterfall',
        barWidth: '45%',
        itemStyle: { borderRadius: [6, 6, 0, 0] },
        emphasis: {
          itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.15)' },
        },
        label: {
          show: true,
          position: 'top',
          formatter: (params: unknown) => {
            const p = params as { dataIndex: number; value: number };
            const isDeduction = p.dataIndex >= 1 && p.dataIndex <= 3;
            return `${isDeduction ? '-' : ''}₹${p.value.toFixed(0)}M`;
          },
          fontSize: 11,
          fontWeight: 600,
          color: '#374151',
        },
        data: barData.map((val, i) => ({
          value: val,
          itemStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: gradientColors[i][0] },
                { offset: 1, color: gradientColors[i][1] },
              ],
            },
          },
        })),
      },
    ],
    animationDuration: 800,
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
