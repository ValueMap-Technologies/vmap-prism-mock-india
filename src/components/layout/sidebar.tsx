'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useRole } from '@/hooks/use-role';
import { NAV_ITEMS } from '@/config/navigation';
import { isPhaseEnabled } from '@/config/phases';
import { getThresholdAlerts, getAdvisoryAlertCount } from '@/lib/threshold-alerts';
import {
  LayoutDashboard, PieChart, Layers, Package, Users,
  SlidersHorizontal, FileText, FileCheck, ClipboardCheck, Brain,
  AlertTriangle, ChevronDown, ChevronUp, ExternalLink,
  Gauge, BarChart3, IndianRupee, Sun, TrendingUp,
  UserCircle, AlertCircle, MessageSquare,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { NavItem, Role } from '@/types';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  PieChart,
  Layers,
  Package,
  Users,
  SlidersHorizontal,
  FileText,
  FileCheck,
  ClipboardCheck,
  Brain,
  Gauge,
  BarChart3,
  IndianRupee,
  Sun,
  TrendingUp,
  UserCircle,
  AlertCircle,
  MessageSquare,
};

// Section grouping configuration per role
interface NavSection {
  header: string;
  items: NavItem[];
}

function groupNavItemsByRole(items: NavItem[], role: Role): NavSection[] {
  const sections: NavSection[] = [];

  if (role === 'segment-head') {
    // Segment cockpit
    const segmentItems = items.filter(i => i.href === '/dashboard/segment');
    if (segmentItems.length) sections.push({ header: 'Segment Head', items: segmentItems });

    // PGM items
    const pgmItems = items.filter(i =>
      i.href.startsWith('/dashboard/group') && i.roles.includes('group-head')
    );
    if (pgmItems.length) sections.push({ header: 'Product Group', items: pgmItems });

    // PM items
    const pmItems = items.filter(i =>
      i.href.startsWith('/dashboard/product-manager') && i.roles.includes('product-manager')
    );
    if (pmItems.length) sections.push({ header: 'Product', items: pmItems });

    // RM items
    const rmItems = items.filter(i =>
      i.href.startsWith('/dashboard/relationship-manager') && i.roles.includes('relationship-manager')
    );
    if (rmItems.length) sections.push({ header: 'Relationship', items: rmItems });
  } else if (role === 'group-head') {
    // PGM items
    const pgmItems = items.filter(i =>
      i.href.startsWith('/dashboard/group')
    );
    if (pgmItems.length) sections.push({ header: 'Product Group', items: pgmItems });

    // PM items
    const pmItems = items.filter(i =>
      i.href.startsWith('/dashboard/product-manager')
    );
    if (pmItems.length) sections.push({ header: 'Product', items: pmItems });
  } else if (role === 'product-manager') {
    const pmItems = items.filter(i =>
      i.href.startsWith('/dashboard/product-manager')
    );
    if (pmItems.length) sections.push({ header: 'Product Manager', items: pmItems });
  } else if (role === 'relationship-manager') {
    const rmItems = items.filter(i =>
      i.href.startsWith('/dashboard/relationship-manager')
    );
    if (rmItems.length) sections.push({ header: 'Relationship Manager', items: rmItems });
  }

  // Shared items always at bottom
  const sharedItems = items.filter(i =>
    !i.href.startsWith('/dashboard/')
  );
  if (sharedItems.length) sections.push({ header: 'Shared', items: sharedItems });

  return sections;
}

export function Sidebar() {
  const pathname = usePathname();
  const { role } = useRole();
  const [alertsOpen, setAlertsOpen] = useState(false);

  const visibleItems = NAV_ITEMS.filter(
    (item) => isPhaseEnabled(item.phase) && item.roles.includes(role)
  );

  const sections = groupNavItemsByRole(visibleItems, role);

  const alerts = getThresholdAlerts();
  const advisoryCount = getAdvisoryAlertCount();
  const alertCount = alerts.length + advisoryCount;

  return (
    <aside className="w-64 border-r bg-card flex flex-col h-full">
      <div className="p-6 border-b">
        <h1 className="text-xl font-bold tracking-tight">ValueMap Prism</h1>
        <p className="text-xs text-muted-foreground mt-1">Banking Intelligence Platform</p>
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {sections.map((section, si) => (
          <div key={section.header}>
            {si > 0 && <div className="h-px bg-border my-3" />}
            <p className="text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-wider px-3 mb-1.5">
              {section.header}
            </p>
            {section.items.map((item) => {
              const Icon = ICON_MAP[item.icon];
              const isActive = pathname === item.href;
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
          </div>
        ))}
      </nav>

      {/* Alert Badge */}
      {alertCount > 0 && (
        <div className="border-t">
          <button
            onClick={() => setAlertsOpen(!alertsOpen)}
            className="w-full flex items-center gap-2.5 px-4 py-3 text-sm hover:bg-accent/50 transition-colors"
          >
            <div className="relative">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {alertCount}
              </span>
            </div>
            <span className="flex-1 text-left font-medium text-amber-600 dark:text-amber-400">
              {alerts.length} threshold + {advisoryCount} advisory
            </span>
            {alertsOpen
              ? <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              : <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
            }
          </button>

          {alertsOpen && (
            <div className="max-h-56 overflow-y-auto border-t bg-muted/30">
              {alerts.map((alert, i) => (
                <Link
                  key={`threshold-${i}`}
                  href={alert.href}
                  className="flex items-center gap-2 px-4 py-2 text-xs hover:bg-accent/50 transition-colors group border-b border-border/50 last:border-b-0"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground/90 truncate">
                      {alert.scope}
                    </p>
                    <p className="text-muted-foreground">
                      {alert.metric}{' '}
                      <span className="text-rose-500 dark:text-rose-400 font-semibold">{alert.actual.toFixed(1)}{alert.unit}</span>
                      {' '}vs{' '}
                      <span className="font-medium">{alert.target.toFixed(1)}{alert.unit}</span>
                    </p>
                  </div>
                  <ExternalLink className="h-3 w-3 text-muted-foreground/50 group-hover:text-primary shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="p-4 border-t">
        <p className="text-xs text-muted-foreground">POC — SME Profitability Intelligence</p>
      </div>
    </aside>
  );
}
