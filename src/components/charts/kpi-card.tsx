'use client';

import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CHART_COLORS } from '@/lib/chart-theme';
import { useAnimatedValue } from '@/hooks/use-animated-value';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

interface KPICardProps {
  title: string;
  value: string;
  change?: string;
  trend?: 'up' | 'down' | 'flat';
  trendPositive?: boolean;
  subtitle?: string;
  sparklineData?: number[];
  index?: number;
}

export function KPICard({ title, value, change, trend = 'flat', trendPositive = true, subtitle, sparklineData, index = 0 }: KPICardProps) {
  const animatedValue = useAnimatedValue(value);
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'flat'
    ? 'text-muted-foreground'
    : trendPositive
      ? 'text-teal-600 dark:text-teal-400'
      : 'text-rose-600 dark:text-rose-400';

  const sparklineColor = trend === 'flat'
    ? CHART_COLORS.neutral.base
    : trendPositive
      ? CHART_COLORS.positive.base
      : CHART_COLORS.negative.base;

  const sparklineOption: EChartsOption | null = sparklineData ? {
    grid: { top: 0, left: 0, right: 0, bottom: 0 },
    xAxis: { type: 'category', show: false, boundaryGap: false },
    yAxis: { type: 'value', show: false, min: Math.min(...sparklineData) * 0.95 },
    series: [{
      type: 'line',
      smooth: true,
      showSymbol: false,
      lineStyle: { width: 1.5, color: sparklineColor },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: `${sparklineColor}30` },
            { offset: 1, color: `${sparklineColor}05` },
          ],
        },
      },
      data: sparklineData,
    }],
    animationDuration: 600,
  } : null;

  return (
    <Card
      className="overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-500 fill-mode-both"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <CardContent className="p-6 pb-3">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <p className="text-2xl font-bold mt-1 tabular-nums">{animatedValue}</p>
        {(change || subtitle) && (
          <div className="flex items-center gap-1.5 mt-2">
            {change && (
              <>
                <TrendIcon className={cn('h-3.5 w-3.5', trendColor)} />
                <span className={cn('text-xs font-medium', trendColor)}>{change}</span>
              </>
            )}
            {subtitle && <span className="text-xs text-muted-foreground ml-1">{subtitle}</span>}
          </div>
        )}
      </CardContent>
      {sparklineOption && (
        <div className="px-2 -mb-1">
          <ReactECharts option={sparklineOption} style={{ height: 40 }} notMerge lazyUpdate />
        </div>
      )}
    </Card>
  );
}
