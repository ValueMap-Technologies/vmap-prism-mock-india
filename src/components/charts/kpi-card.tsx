'use client';

import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CHART_COLORS } from '@/lib/chart-theme';
import { useAnimatedValue } from '@/hooks/use-animated-value';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

interface GaugeProps {
  /** Current value (0-100 typically) */
  value: number;
  /** Maximum value for the gauge */
  max?: number;
  /** Thresholds: [warning, good]. Below warning = red, warning-good = amber, above good = green */
  thresholds?: [number, number];
}

interface KPICardProps {
  title: string;
  value: string;
  change?: string;
  trend?: 'up' | 'down' | 'flat';
  trendPositive?: boolean;
  subtitle?: string;
  sparklineData?: number[];
  gauge?: GaugeProps;
  /** Threshold status override for the card accent border */
  status?: 'good' | 'warning' | 'danger';
  /** Target/benchmark display (e.g. "₹2.8B", "15.0%") */
  target?: string;
  /** Label for target (default: "Target") */
  targetLabel?: string;
  index?: number;
}

function GaugeRing({ value, max = 30, thresholds = [10, 15] }: GaugeProps) {
  const pct = Math.min(value / max, 1);
  const radius = 22;
  const stroke = 4;
  const circumference = 2 * Math.PI * radius;
  const dashoffset = circumference * (1 - pct);

  let color: string;
  if (value >= thresholds[1]) {
    color = CHART_COLORS.positive.base;
  } else if (value >= thresholds[0]) {
    color = CHART_COLORS.amber.base;
  } else {
    color = CHART_COLORS.negative.base;
  }

  return (
    <svg width="52" height="52" viewBox="0 0 52 52" className="shrink-0">
      <circle
        cx="26" cy="26" r={radius}
        fill="none"
        stroke="currentColor"
        className="text-muted/40"
        strokeWidth={stroke}
      />
      <circle
        cx="26" cy="26" r={radius}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={dashoffset}
        transform="rotate(-90 26 26)"
        className="transition-all duration-1000 ease-out"
      />
      <text
        x="26" y="26"
        textAnchor="middle"
        dominantBaseline="central"
        className="fill-foreground text-[9px] font-bold tabular-nums"
      >
        {value.toFixed(1)}
      </text>
    </svg>
  );
}

const STATUS_BORDER: Record<string, string> = {
  good: 'border-l-4 border-l-teal-500/60 dark:border-l-teal-400/50',
  warning: 'border-l-4 border-l-amber-500/60 dark:border-l-amber-400/50',
  danger: 'border-l-4 border-l-rose-500/60 dark:border-l-rose-400/50',
};

export function KPICard({ title, value, change, trend = 'flat', trendPositive = true, subtitle, sparklineData, gauge, status, target, targetLabel = 'Target', index = 0 }: KPICardProps) {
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
      className={cn(
        'overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-500 fill-mode-both',
        status && STATUS_BORDER[status],
      )}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <CardContent className="p-6 pb-3">
        <div className={cn('flex items-start', gauge ? 'justify-between gap-2' : '')}>
          <div className="min-w-0">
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
            {target && (
              <p className="text-[11px] text-muted-foreground/70 mt-1 tabular-nums">
                {targetLabel}: <span className="font-medium text-muted-foreground">{target}</span>
              </p>
            )}
          </div>
          {gauge && <GaugeRing {...gauge} />}
        </div>
      </CardContent>
      {sparklineOption && (
        <div className="px-2 -mb-1">
          <ReactECharts option={sparklineOption} style={{ height: 40 }} notMerge lazyUpdate />
        </div>
      )}
    </Card>
  );
}
