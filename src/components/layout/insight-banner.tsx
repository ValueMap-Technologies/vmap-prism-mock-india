'use client';

import { Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InsightBannerProps {
  insights: string[];
  className?: string;
}

export function InsightBanner({ insights, className }: InsightBannerProps) {
  if (!insights.length) return null;

  return (
    <div
      className={cn(
        'rounded-lg border border-teal-500/20 bg-teal-500/5 dark:bg-teal-400/5 px-5 py-4',
        'animate-in fade-in slide-in-from-top-2 duration-700',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <div className="rounded-md bg-teal-500/10 dark:bg-teal-400/10 p-1.5 mt-0.5">
          <Lightbulb className="h-4 w-4 text-teal-600 dark:text-teal-400" />
        </div>
        <div className="space-y-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Key Insights
          </p>
          <div className="text-sm text-foreground/85 leading-relaxed">
            {insights.map((insight, i) => (
              <span key={i}>
                {i > 0 && <span className="mx-1.5 text-muted-foreground/40">|</span>}
                {insight}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
