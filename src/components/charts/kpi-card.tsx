'use client';

import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KPICardProps {
  title: string;
  value: string;
  change?: string;
  trend?: 'up' | 'down' | 'flat';
  trendPositive?: boolean;
  subtitle?: string;
}

export function KPICard({ title, value, change, trend = 'flat', trendPositive = true, subtitle }: KPICardProps) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'flat'
    ? 'text-muted-foreground'
    : trendPositive
      ? 'text-emerald-600'
      : 'text-red-500';

  return (
    <Card>
      <CardContent className="p-6">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <p className="text-2xl font-bold mt-1">{value}</p>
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
    </Card>
  );
}
