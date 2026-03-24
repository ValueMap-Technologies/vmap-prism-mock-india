'use client';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ContextBarBadge {
  label: string;
  variant?: 'outline' | 'secondary' | 'default';
}

interface ContextBarProps {
  question: string;
  badges?: ContextBarBadge[];
  className?: string;
}

export function ContextBar({ question, badges, className }: ContextBarProps) {
  return (
    <div
      className={cn(
        'rounded-lg border border-border/50 bg-muted/30 px-5 py-3',
        'animate-in fade-in duration-500',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm italic text-muted-foreground">{question}</p>
        {badges && badges.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {badges.map((badge, i) => (
              <Badge key={i} variant={badge.variant ?? 'outline'} className="text-xs">
                {badge.label}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
