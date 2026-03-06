'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

interface TrendLine {
  key: string;
  name: string;
  color: string;
}

interface TrendChartProps {
  title: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any[];
  lines: TrendLine[];
  height?: number;
  yAxisLabel?: string;
}

const GRADIENT_MAP: Record<string, [string, string]> = {
  'hsl(215, 70%, 55%)': ['#3b82f6', '#93c5fd'],
  'hsl(150, 60%, 45%)': ['#10b981', '#6ee7b7'],
  'hsl(0, 65%, 55%)':   ['#ef4444', '#fca5a5'],
  'hsl(35, 85%, 55%)':  ['#f59e0b', '#fcd34d'],
};

export function TrendChart({ title, data, lines, height = 350, yAxisLabel }: TrendChartProps) {
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255,255,255,0.95)',
      borderColor: '#e5e7eb',
      borderWidth: 1,
      textStyle: { color: '#374151', fontSize: 13 },
    },
    legend: {
      bottom: 0,
      itemGap: 24,
      textStyle: { color: '#6b7280', fontSize: 12 },
      itemWidth: 16,
      itemHeight: 3,
    },
    grid: {
      top: yAxisLabel ? 30 : 20,
      left: 10,
      right: 16,
      bottom: 40,
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: data.map((d) => d.month),
      axisLine: { lineStyle: { color: '#e5e7eb' } },
      axisTick: { show: false },
      axisLabel: { color: '#6b7280', fontSize: 11 },
      boundaryGap: false,
    },
    yAxis: {
      type: 'value',
      name: yAxisLabel,
      nameTextStyle: { color: '#9ca3af', fontSize: 11, padding: [0, 0, 8, 0] },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: '#f3f4f6', type: 'dashed' } },
      axisLabel: { color: '#9ca3af', fontSize: 11 },
    },
    series: lines.map((line) => {
      const [startColor, endColor] = GRADIENT_MAP[line.color] || [line.color, line.color];
      return {
        name: line.name,
        type: 'line' as const,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        showSymbol: false,
        lineStyle: { width: 2.5, color: startColor },
        itemStyle: { color: startColor },
        emphasis: {
          focus: 'series' as const,
          itemStyle: { borderWidth: 2, borderColor: '#fff', shadowBlur: 8, shadowColor: `${startColor}66` },
        },
        areaStyle: {
          color: {
            type: 'linear' as const,
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: `${startColor}25` },
              { offset: 1, color: `${endColor}05` },
            ],
          },
        },
        data: data.map((d) => d[line.key]),
      };
    }),
    animationDuration: 1000,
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
