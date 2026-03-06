import { RoleConfig } from '@/types';

export const ROLES: RoleConfig[] = [
  {
    id: 'executive',
    label: 'CFO / Executive',
    shortLabel: 'Executive',
    description: 'Enterprise-wide dashboard with strategic insights',
    defaultPath: '/dashboard/executive',
  },
  {
    id: 'segment-head',
    label: 'Segment Head',
    shortLabel: 'Segment',
    description: 'Segment profitability & concentration analysis',
    defaultPath: '/dashboard/segment',
  },
  {
    id: 'group-head',
    label: 'Product Group Head',
    shortLabel: 'Group',
    description: 'Portfolio view across product cluster',
    defaultPath: '/dashboard/group',
  },
  {
    id: 'product-manager',
    label: 'Product Manager',
    shortLabel: 'Product',
    description: 'Individual product profitability & pricing analysis',
    defaultPath: '/dashboard/product-manager',
  },
  {
    id: 'relationship-manager',
    label: 'Relationship Manager',
    shortLabel: 'RM',
    description: 'Customer-level cross-product analysis',
    defaultPath: '/dashboard/relationship',
  },
];

export function getRoleConfig(roleId: string): RoleConfig {
  return ROLES.find((r) => r.id === roleId) || ROLES[0];
}
