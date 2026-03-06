import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface MetricCellProps {
  value: number;
  formatted: string;
  thresholds: [number, number]; // [warning, good]
  /** If true, lower is better (e.g., cost ratios) */
  inverse?: boolean;
  showArrow?: boolean;
  className?: string;
}

export function MetricCell({ value, formatted, thresholds, inverse = false, showArrow, className }: MetricCellProps) {
  const [warn, good] = thresholds;

  let level: 'good' | 'warning' | 'danger';
  if (inverse) {
    level = value <= good ? 'good' : value <= warn ? 'warning' : 'danger';
  } else {
    level = value >= good ? 'good' : value >= warn ? 'warning' : 'danger';
  }

  const bg: Record<string, string> = {
    good: 'bg-teal-500/10 text-teal-700 dark:text-teal-400',
    warning: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    danger: 'bg-rose-500/10 text-rose-700 dark:text-rose-400',
  };

  return (
    <span className={cn('inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums', bg[level], className)}>
      {showArrow && (
        level === 'good'
          ? <TrendingUp className="h-3 w-3" />
          : level === 'danger'
            ? <TrendingDown className="h-3 w-3" />
            : null
      )}
      {formatted}
    </span>
  );
}
