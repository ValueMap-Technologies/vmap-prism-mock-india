'use client';

import { IndianRupee, ArrowUpRight, ShieldAlert, Eye, AlertTriangle, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { ActionType, Priority } from '@/types';

const ACTION_CONFIG: Record<ActionType, { label: string; icon: React.ElementType; borderColor: string }> = {
  reprice:    { label: 'Reprice',    icon: IndianRupee,    borderColor: 'border-l-blue-500' },
  'cross-sell': { label: 'Cross-sell', icon: ArrowUpRight, borderColor: 'border-l-teal-500' },
  retain:     { label: 'Retain',     icon: ShieldAlert,    borderColor: 'border-l-amber-500' },
  monitor:    { label: 'Monitor',    icon: Eye,            borderColor: 'border-l-slate-500' },
  escalate:   { label: 'Escalate',   icon: AlertTriangle,  borderColor: 'border-l-rose-500' },
  renew:      { label: 'Renew',      icon: RefreshCw,      borderColor: 'border-l-indigo-500' },
};

const PRIORITY_VARIANT: Record<Priority, 'risk-high' | 'risk-medium' | 'secondary'> = {
  high: 'risk-high',
  medium: 'risk-medium',
  low: 'secondary',
};

interface RecommendationCardProps {
  actionType: ActionType;
  title: string;
  description: string;
  impact?: string;
  priority: Priority;
  clientName?: string;
  className?: string;
}

export function RecommendationCard({
  actionType,
  title,
  description,
  impact,
  priority,
  clientName,
  className,
}: RecommendationCardProps) {
  const config = ACTION_CONFIG[actionType];
  const Icon = config.icon;

  return (
    <Card
      className={cn(
        'border-l-4 transition-shadow hover:shadow-md',
        config.borderColor,
        className,
      )}
    >
      <CardContent className="px-4 py-3">
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="outline" className="gap-1 text-xs">
            <Icon className="h-3 w-3" />
            {config.label}
          </Badge>
          <Badge variant={PRIORITY_VARIANT[priority]} className="text-xs">
            {priority}
          </Badge>
          {clientName && (
            <span className="text-xs text-muted-foreground ml-auto truncate max-w-[160px]">
              {clientName}
            </span>
          )}
        </div>
        <p className="text-sm font-semibold text-foreground mb-1">{title}</p>
        <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
        {impact && (
          <div className="mt-2 pt-2 border-t border-border/50">
            <span className="text-xs font-medium text-teal-600 dark:text-teal-400">
              Expected impact: {impact}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
