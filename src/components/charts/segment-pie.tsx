'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

interface SegmentPieProps {
  title: string;
  data: Array<{ name: string; value: number }>;
  height?: number;
}

export function SegmentPie({ title, data, height = 350 }: SegmentPieProps) {
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(255,255,255,0.95)',
      borderColor: '#e5e7eb',
      borderWidth: 1,
      textStyle: { color: '#374151', fontSize: 13 },
      formatter: (params: unknown) => {
        const p = params as { name: string; value: number; percent: number; color: string };
        return `<div style="display:flex;align-items:center;gap:8px">
          <span style="width:10px;height:10px;border-radius:50%;background:${p.color};display:inline-block"></span>
          <span>${p.name}</span>
        </div>
        <div style="margin-top:4px;font-weight:600;font-size:15px">₹${p.value.toFixed(1)}M <span style="color:#9ca3af;font-weight:400;font-size:12px">(${p.percent.toFixed(1)}%)</span></div>`;
      },
    },
    legend: {
      bottom: 0,
      itemGap: 16,
      textStyle: { color: '#6b7280', fontSize: 12 },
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
          borderColor: '#fff',
          borderWidth: 3,
        },
        label: {
          show: true,
          formatter: '{b}\n{d}%',
          fontSize: 11,
          color: '#6b7280',
          lineHeight: 16,
        },
        labelLine: {
          length: 12,
          length2: 8,
          lineStyle: { color: '#d1d5db' },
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
          itemStyle: { color: COLORS[i % COLORS.length] },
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
