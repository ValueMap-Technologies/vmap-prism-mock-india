'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRole } from '@/hooks/use-role';
import { NAV_ITEMS } from '@/config/navigation';
import { isPhaseEnabled } from '@/config/phases';
import {
  LayoutDashboard, PieChart, Layers, Package, Users,
  SlidersHorizontal, FileText, FileCheck, ClipboardCheck, Brain,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard, PieChart, Layers, Package, Users,
  SlidersHorizontal, FileText, FileCheck, ClipboardCheck, Brain,
};

export function Sidebar() {
  const pathname = usePathname();
  const { role } = useRole();

  const visibleItems = NAV_ITEMS.filter(
    (item) => isPhaseEnabled(item.phase) && item.roles.includes(role)
  );

  return (
    <aside className="w-64 border-r bg-card flex flex-col h-full">
      <div className="p-6 border-b">
        <h1 className="text-xl font-bold tracking-tight">ValueMap Prism</h1>
        <p className="text-xs text-muted-foreground mt-1">Banking Intelligence Platform</p>
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = ICON_MAP[item.icon];
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              {Icon && <Icon className="h-4 w-4 shrink-0" />}
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t">
        <p className="text-xs text-muted-foreground">Phase 1 — Revenue & Profitability</p>
      </div>
    </aside>
  );
}
