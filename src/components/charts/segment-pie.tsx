'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SERIES_PALETTE } from '@/lib/chart-theme';
import { useChartTheme } from '@/hooks/use-chart-theme';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

interface SegmentPieProps {
  title: string;
  data: Array<{ name: string; value: number }>;
  height?: number;
}

export function SegmentPie({ title, data, height = 350 }: SegmentPieProps) {
  const t = useChartTheme();

  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      backgroundColor: t.tooltip.backgroundColor,
      borderColor: t.tooltip.borderColor,
      borderWidth: 1,
      textStyle: t.tooltip.textStyle,
      formatter: (params: unknown) => {
        const p = params as { name: string; value: number; percent: number; color: string };
        return `<div style="display:flex;align-items:center;gap:8px">
          <span style="width:10px;height:10px;border-radius:50%;background:${p.color};display:inline-block"></span>
          <span>${p.name}</span>
        </div>
        <div style="margin-top:4px;font-weight:600;font-size:15px">₹${p.value.toFixed(1)}M <span style="color:${t.axisLabel.color};font-weight:400;font-size:12px">(${p.percent.toFixed(1)}%)</span></div>`;
      },
    },
    legend: {
      bottom: 0,
      itemGap: 16,
      textStyle: { color: t.legend.color, fontSize: 12 },
      itemWidth: 12,
      itemHeight: 12,
    },
    series: [
      {
        type: 'pie',
        radius: ['48%', '72%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 6,
          borderColor: t.pieBorderColor,
          borderWidth: 3,
        },
        label: {
          show: true,
          formatter: '{b}\n{d}%',
          fontSize: 11,
          color: t.axisLabel.color,
          lineHeight: 16,
        },
        labelLine: {
          length: 12,
          length2: 8,
          lineStyle: { color: t.axisLine.color },
        },
        emphasis: {
          scale: true,
          scaleSize: 8,
          itemStyle: {
            shadowBlur: 16,
            shadowColor: 'rgba(0,0,0,0.15)',
          },
          label: {
            show: true,
            fontSize: 13,
            fontWeight: 'bold',
          },
        },
        data: data.map((d, i) => ({
          name: d.name,
          value: d.value,
          itemStyle: { color: SERIES_PALETTE[i % SERIES_PALETTE.length] },
        })),
      },
    ],
    animationType: 'scale',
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
