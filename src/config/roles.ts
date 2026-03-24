import { RoleConfig } from '@/types';

export const ROLES: RoleConfig[] = [
  {
    id: 'segment-head',
    label: 'Segment Head',
    shortLabel: 'Segment',
    description: 'Board-ready SME segment cockpit with growth, risk and wallet leakage views',
    defaultPath: '/dashboard/segment',
  },
  {
    id: 'group-head',
    label: 'Product Group Manager',
    shortLabel: 'PGM',
    description: 'Assets portfolio view with cross-product context and commitment tracking',
    defaultPath: '/dashboard/group',
  },
  {
    id: 'product-manager',
    label: 'Product Manager',
    shortLabel: 'PM',
    description: 'Product profitability, pricing, seasonal analytics and simulation',
    defaultPath: '/dashboard/product-manager',
  },
  {
    id: 'relationship-manager',
    label: 'Relationship Manager',
    shortLabel: 'RM',
    description: 'Client-level cross-product relationship view with action centre',
    defaultPath: '/dashboard/relationship-manager',
  },
];

export function getRoleConfig(roleId: string): RoleConfig {
  return ROLES.find((r) => r.id === roleId) || ROLES[0];
}
