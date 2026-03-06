'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

interface RevenueChartProps {
  title: string;
  data: Array<{ name: string; revenue: number; netIncome: number }>;
  height?: number;
}

export function RevenueChart({ title, data, height = 350 }: RevenueChartProps) {
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(255,255,255,0.95)',
      borderColor: '#e5e7eb',
      borderWidth: 1,
      textStyle: { color: '#374151', fontSize: 13 },
      formatter: (params: unknown) => {
        const items = params as Array<{ seriesName: string; value: number; color: string }>;
        let html = `<div style="font-weight:600;margin-bottom:6px">${items[0] && 'axisValue' in (items[0] as Record<string, unknown>) ? (items[0] as Record<string, unknown>).axisValue : ''}</div>`;
        items.forEach((item) => {
          html += `<div style="display:flex;align-items:center;gap:6px;margin:3px 0">
            <span style="width:10px;height:10px;border-radius:50%;background:${item.color};display:inline-block"></span>
            <span>${item.seriesName}</span>
            <span style="margin-left:auto;font-weight:600">₹${item.value.toFixed(1)}M</span>
          </div>`;
        });
        return html;
      },
    },
    legend: {
      bottom: 0,
      itemGap: 24,
      textStyle: { color: '#6b7280', fontSize: 12 },
      itemWidth: 12,
      itemHeight: 12,
    },
    grid: {
      top: 20,
      left: 10,
      right: 16,
      bottom: 40,
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: data.map((d) => d.name),
      axisLine: { lineStyle: { color: '#e5e7eb' } },
      axisTick: { show: false },
      axisLabel: { color: '#6b7280', fontSize: 12 },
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
        name: 'Revenue',
        type: 'bar',
        barWidth: '30%',
        itemStyle: {
          borderRadius: [6, 6, 0, 0],
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: '#3b82f6' },
              { offset: 1, color: '#60a5fa' },
            ],
          },
        },
        emphasis: {
          itemStyle: { shadowBlur: 10, shadowColor: 'rgba(59,130,246,0.3)' },
        },
        data: data.map((d) => d.revenue),
      },
      {
        name: 'Net Income',
        type: 'bar',
        barWidth: '30%',
        itemStyle: {
          borderRadius: [6, 6, 0, 0],
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: '#10b981' },
              { offset: 1, color: '#34d399' },
            ],
          },
        },
        emphasis: {
          itemStyle: { shadowBlur: 10, shadowColor: 'rgba(16,185,129,0.3)' },
        },
        data: data.map((d) => d.netIncome),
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
