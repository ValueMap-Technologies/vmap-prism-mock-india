'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useChartTheme } from '@/hooks/use-chart-theme';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

interface HeatmapChartProps {
  title: string;
  xLabels: string[];
  yLabels: string[];
  /** data: [xIndex, yIndex, value][] */
  data: [number, number, number][];
  height?: number;
}

export function HeatmapChart({ title, xLabels, yLabels, data, height = 320 }: HeatmapChartProps) {
  const t = useChartTheme();

  const values = data.map((d) => d[2]);
  const min = Math.min(...values);
  const max = Math.max(...values);

  const option: EChartsOption = {
    tooltip: {
      position: 'top',
      backgroundColor: t.tooltip.backgroundColor,
      borderColor: t.tooltip.borderColor,
      borderWidth: 1,
      textStyle: t.tooltip.textStyle,
      formatter: (params: unknown) => {
        const p = params as { value: [number, number, number] };
        return `<div style="font-weight:600">${yLabels[p.value[1]]} × ${xLabels[p.value[0]]}</div>
          <div style="font-size:15px;margin-top:4px">${p.value[2].toFixed(1)}%</div>`;
      },
    },
    grid: {
      top: 10,
      left: 10,
      right: 80,
      bottom: 10,
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: xLabels,
      splitArea: { show: true },
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: t.axisLabel.color, fontSize: 11 },
    },
    yAxis: {
      type: 'category',
      data: yLabels,
      splitArea: { show: true },
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: t.axisLabel.color, fontSize: 11 },
    },
    visualMap: {
      min,
      max,
      calculable: true,
      orient: 'vertical',
      right: 0,
      top: 'center',
      inRange: {
        color: ['#b44554', '#c4903a', '#d4a332', '#6b9e78', '#0d7377'],
      },
      textStyle: { color: t.axisLabel.color, fontSize: 10 },
      formatter: (value: unknown) => `${Number(value).toFixed(0)}%`,
    },
    series: [{
      type: 'heatmap',
      data,
      label: {
        show: true,
        formatter: (params: unknown) => {
          const p = params as { value: [number, number, number] };
          return `${p.value[2].toFixed(1)}`;
        },
        fontSize: 11,
        fontWeight: 600,
        color: '#fff',
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowColor: 'rgba(0,0,0,0.25)',
        },
      },
      itemStyle: {
        borderColor: t.pieBorderColor,
        borderWidth: 2,
        borderRadius: 3,
      },
    }],
    animationDuration: 800,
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
