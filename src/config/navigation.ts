import { NavItem } from '@/types';

export const NAV_ITEMS: NavItem[] = [
  // --- Segment Head ---
  {
    label: 'Segment Cockpit',
    href: '/dashboard/segment',
    icon: 'Gauge',
    phase: 1,
    roles: ['segment-head'],
  },

  // --- Product Group Manager ---
  {
    label: 'Portfolio Overview',
    href: '/dashboard/group',
    icon: 'Layers',
    phase: 1,
    roles: ['group-head', 'segment-head'],
  },
  {
    label: 'Profitability Waterfall',
    href: '/dashboard/group/profitability',
    icon: 'BarChart3',
    phase: 1,
    roles: ['group-head', 'segment-head'],
  },
  {
    label: 'Commitment Review',
    href: '/dashboard/group/commitments',
    icon: 'ClipboardCheck',
    phase: 1,
    roles: ['group-head', 'segment-head'],
  },

  // --- Product Manager ---
  {
    label: 'Portfolio Overview',
    href: '/dashboard/product-manager',
    icon: 'Package',
    phase: 1,
    roles: ['product-manager', 'group-head', 'segment-head'],
  },
  {
    label: 'Profitability Waterfall',
    href: '/dashboard/product-manager/profitability',
    icon: 'BarChart3',
    phase: 1,
    roles: ['product-manager', 'group-head', 'segment-head'],
  },
  {
    label: 'Pricing Dashboard',
    href: '/dashboard/product-manager/pricing',
    icon: 'IndianRupee',
    phase: 1,
    roles: ['product-manager', 'group-head', 'segment-head'],
  },
  {
    label: 'Seasonal Patterns',
    href: '/dashboard/product-manager/seasonal',
    icon: 'Sun',
    phase: 1,
    roles: ['product-manager', 'group-head', 'segment-head'],
  },
  {
    label: 'Dynamic Pricing',
    href: '/dashboard/product-manager/dynamic-pricing',
    icon: 'TrendingUp',
    phase: 1,
    roles: ['product-manager', 'group-head'],
  },
  {
    label: 'AI Insights',
    href: '/dashboard/product-manager/ai-insights',
    icon: 'Brain',
    phase: 1,
    roles: ['product-manager', 'group-head', 'segment-head'],
  },
  {
    label: 'Proposals',
    href: '/dashboard/product-manager/proposals',
    icon: 'FileCheck',
    phase: 1,
    roles: ['product-manager', 'group-head'],
  },
  {
    label: 'Commitment Review',
    href: '/dashboard/product-manager/commitments',
    icon: 'ClipboardCheck',
    phase: 1,
    roles: ['product-manager'],
  },

  // --- Relationship Manager ---
  {
    label: 'RM Dashboard',
    href: '/dashboard/relationship-manager',
    icon: 'LayoutDashboard',
    phase: 1,
    roles: ['relationship-manager', 'segment-head'],
  },
  {
    label: 'Client Portfolio',
    href: '/dashboard/relationship-manager/portfolio',
    icon: 'Users',
    phase: 1,
    roles: ['relationship-manager', 'segment-head'],
  },
  {
    label: 'Client 360',
    href: '/dashboard/relationship-manager/client-360',
    icon: 'UserCircle',
    phase: 1,
    roles: ['relationship-manager', 'segment-head'],
  },
  {
    label: 'Action Centre',
    href: '/dashboard/relationship-manager/action-centre',
    icon: 'AlertCircle',
    phase: 1,
    roles: ['relationship-manager', 'segment-head'],
  },
  {
    label: 'Proposals',
    href: '/dashboard/relationship-manager/proposals',
    icon: 'FileCheck',
    phase: 1,
    roles: ['relationship-manager'],
  },
  {
    label: 'Commitment Review',
    href: '/dashboard/relationship-manager/commitments',
    icon: 'ClipboardCheck',
    phase: 1,
    roles: ['relationship-manager'],
  },

  // --- Shared ---
  {
    label: 'Simulation',
    href: '/simulation',
    icon: 'SlidersHorizontal',
    phase: 1,
    roles: ['segment-head', 'group-head', 'product-manager', 'relationship-manager'],
  },
  {
    label: 'Reports',
    href: '/reports',
    icon: 'FileText',
    phase: 1,
    roles: ['segment-head', 'group-head', 'product-manager', 'relationship-manager'],
  },
  {
    label: 'AI Copilot',
    href: '/copilot',
    icon: 'MessageSquare',
    phase: 1,
    roles: ['segment-head', 'group-head', 'product-manager', 'relationship-manager'],
  },
];
