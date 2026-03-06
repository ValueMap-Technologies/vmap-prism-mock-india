'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SERIES_PALETTE } from '@/lib/chart-theme';
import { useChartTheme } from '@/hooks/use-chart-theme';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

interface TreemapItem {
  name: string;
  value: number;
  children?: TreemapItem[];
}

interface TreemapChartProps {
  title: string;
  data: TreemapItem[];
  height?: number;
}

export function TreemapChart({ title, data, height = 350 }: TreemapChartProps) {
  const t = useChartTheme();

  const coloredData = data.map((item, i) => ({
    ...item,
    itemStyle: { color: SERIES_PALETTE[i % SERIES_PALETTE.length] },
    children: item.children?.map((child, j) => ({
      ...child,
      itemStyle: {
        color: SERIES_PALETTE[i % SERIES_PALETTE.length],
        opacity: 0.6 + (j * 0.1),
      },
    })),
  }));

  const option: EChartsOption = {
    tooltip: {
      backgroundColor: t.tooltip.backgroundColor,
      borderColor: t.tooltip.borderColor,
      borderWidth: 1,
      textStyle: t.tooltip.textStyle,
      formatter: (params: unknown) => {
        const p = params as { name: string; value: number; treePathInfo: Array<{ name: string }> };
        const path = p.treePathInfo?.map((n) => n.name).filter(Boolean).join(' → ');
        return `<div style="font-weight:600">${path || p.name}</div>
          <div style="font-size:15px;margin-top:4px">₹${p.value.toFixed(1)}M</div>`;
      },
    },
    series: [{
      type: 'treemap',
      data: coloredData,
      roam: false,
      nodeClick: false,
      breadcrumb: { show: false },
      label: {
        show: true,
        formatter: '{b}\n₹{c}M',
        fontSize: 11,
        fontWeight: 600,
        color: '#fff',
        lineHeight: 16,
      },
      upperLabel: {
        show: true,
        height: 24,
        fontSize: 12,
        fontWeight: 600,
        color: '#fff',
        backgroundColor: 'transparent',
      },
      itemStyle: {
        borderColor: t.pieBorderColor,
        borderWidth: 2,
        borderRadius: 4,
        gapWidth: 2,
      },
      levels: [
        {
          itemStyle: {
            borderWidth: 3,
            borderColor: t.pieBorderColor,
            gapWidth: 3,
          },
          upperLabel: { show: true },
        },
        {
          itemStyle: {
            borderWidth: 1,
            borderColor: t.pieBorderColor,
            gapWidth: 1,
          },
          label: { show: true, fontSize: 10 },
        },
      ],
    }],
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
