import { TrendingUp, AlertTriangle, Sparkles, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

const ICONS = {
  trend: TrendingUp,
  alert: AlertTriangle,
  opportunity: Sparkles,
  info: Info,
} as const;

interface InsightCaptionProps {
  text: string;
  icon?: keyof typeof ICONS;
  className?: string;
}

export function InsightCaption({ text, icon = 'info', className }: InsightCaptionProps) {
  const Icon = ICONS[icon];

  return (
    <div
      className={cn(
        'border-l-2 border-primary/30 pl-3 py-1.5 mt-2',
        className,
      )}
    >
      <p className="text-xs italic text-muted-foreground leading-relaxed">
        <Icon className="inline h-3 w-3 mr-1 -mt-0.5 text-muted-foreground/60" />
        {text}
      </p>
    </div>
  );
}
