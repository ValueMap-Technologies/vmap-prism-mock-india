import { NavItem } from '@/types';

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Executive Dashboard',
    href: '/dashboard/executive',
    icon: 'LayoutDashboard',
    phase: 1,
    roles: ['executive'],
  },
  {
    label: 'Segment Dashboard',
    href: '/dashboard/segment',
    icon: 'PieChart',
    phase: 1,
    roles: ['segment-head', 'executive'],
  },
  {
    label: 'Group Dashboard',
    href: '/dashboard/group',
    icon: 'Layers',
    phase: 1,
    roles: ['group-head', 'segment-head', 'executive'],
  },
  {
    label: 'Product Dashboard',
    href: '/dashboard/product-manager',
    icon: 'Package',
    phase: 1,
    roles: ['product-manager', 'group-head', 'segment-head', 'executive'],
  },
  {
    label: 'Relationship Dashboard',
    href: '/dashboard/relationship',
    icon: 'Users',
    phase: 1,
    roles: ['relationship-manager', 'segment-head', 'executive'],
  },
  {
    label: 'What-If Simulation',
    href: '/simulation',
    icon: 'SlidersHorizontal',
    phase: 1,
    roles: ['executive', 'segment-head', 'group-head', 'product-manager', 'relationship-manager'],
  },
  {
    label: 'Reports',
    href: '/reports',
    icon: 'FileText',
    phase: 1,
    roles: ['executive', 'segment-head', 'group-head', 'product-manager', 'relationship-manager'],
  },
  // Phase 2
  {
    label: 'Proposals',
    href: '/proposals',
    icon: 'FileCheck',
    phase: 2,
    roles: ['executive', 'segment-head', 'group-head', 'relationship-manager'],
  },
  {
    label: 'Commitment Review',
    href: '/commitments',
    icon: 'ClipboardCheck',
    phase: 2,
    roles: ['executive', 'segment-head', 'relationship-manager'],
  },
  // Phase 3
  {
    label: 'AI Insights',
    href: '/ai-insights',
    icon: 'Brain',
    phase: 3,
    roles: ['executive', 'segment-head', 'group-head', 'product-manager', 'relationship-manager'],
  },
];
