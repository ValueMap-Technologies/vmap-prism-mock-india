'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CHART_COLORS } from '@/lib/chart-theme';
import { useChartTheme } from '@/hooks/use-chart-theme';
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

const COLOR_KEY_MAP: Record<string, [string, string]> = {
  revenue:     [CHART_COLORS.revenue.base, CHART_COLORS.revenue.light],
  netIncome:   [CHART_COLORS.netIncome.base, CHART_COLORS.netIncome.light],
  costOfFunds: [CHART_COLORS.costOfFunds.base, CHART_COLORS.costOfFunds.light],
};

export function TrendChart({ title, data, lines, height = 350, yAxisLabel }: TrendChartProps) {
  const t = useChartTheme();

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: t.tooltip.backgroundColor,
      borderColor: t.tooltip.borderColor,
      borderWidth: 1,
      textStyle: t.tooltip.textStyle,
    },
    legend: {
      bottom: 0,
      itemGap: 24,
      textStyle: { color: t.legend.color, fontSize: 12 },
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
      axisLine: { lineStyle: { color: t.axisLine.color } },
      axisTick: { show: false },
      axisLabel: { color: t.axisLabel.color, fontSize: 11 },
      boundaryGap: false,
    },
    yAxis: {
      type: 'value',
      name: yAxisLabel,
      nameTextStyle: { color: t.axisLabel.color, fontSize: 11, padding: [0, 0, 8, 0] },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
      axisLabel: { color: t.axisLabel.color, fontSize: 11 },
    },
    series: lines.map((line) => {
      const [startColor, endColor] = COLOR_KEY_MAP[line.key] || [line.color, line.color];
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
          itemStyle: { borderWidth: 2, borderColor: t.pieBorderColor, shadowBlur: 8, shadowColor: `${startColor}66` },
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
