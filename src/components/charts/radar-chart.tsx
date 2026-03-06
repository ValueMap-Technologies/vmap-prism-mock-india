'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SERIES_PALETTE } from '@/lib/chart-theme';
import { useChartTheme } from '@/hooks/use-chart-theme';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

interface RadarIndicator {
  name: string;
  max: number;
}

interface RadarSeries {
  name: string;
  values: number[];
}

interface RadarChartProps {
  title: string;
  indicators: RadarIndicator[];
  series: RadarSeries[];
  height?: number;
}

export function RadarChart({ title, indicators, series, height = 380 }: RadarChartProps) {
  const t = useChartTheme();

  const option: EChartsOption = {
    tooltip: {
      backgroundColor: t.tooltip.backgroundColor,
      borderColor: t.tooltip.borderColor,
      borderWidth: 1,
      textStyle: t.tooltip.textStyle,
    },
    legend: {
      bottom: 0,
      itemGap: 20,
      textStyle: { color: t.legend.color, fontSize: 12 },
      itemWidth: 14,
      itemHeight: 14,
    },
    radar: {
      indicator: indicators,
      shape: 'polygon',
      radius: '65%',
      center: ['50%', '48%'],
      axisName: {
        color: t.axisLabel.color,
        fontSize: 11,
        fontWeight: 500,
      },
      axisLine: {
        lineStyle: { color: t.splitLine.color },
      },
      splitLine: {
        lineStyle: { color: t.splitLine.color },
      },
      splitArea: {
        areaStyle: {
          color: ['transparent', 'transparent'],
        },
      },
    },
    series: [{
      type: 'radar',
      data: series.map((s, i) => ({
        name: s.name,
        value: s.values,
        lineStyle: {
          width: 2,
          color: SERIES_PALETTE[i % SERIES_PALETTE.length],
        },
        itemStyle: {
          color: SERIES_PALETTE[i % SERIES_PALETTE.length],
        },
        areaStyle: {
          color: `${SERIES_PALETTE[i % SERIES_PALETTE.length]}20`,
        },
        emphasis: {
          areaStyle: {
            color: `${SERIES_PALETTE[i % SERIES_PALETTE.length]}40`,
          },
        },
      })),
      symbol: 'circle',
      symbolSize: 6,
    }],
    animationDuration: 1000,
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
