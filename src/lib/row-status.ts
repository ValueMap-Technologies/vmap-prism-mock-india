// ==========================================
// Table row status highlighting helpers
// Returns Tailwind classes for subtle row tinting
// ==========================================

import type { RowStatus, Customer, Commitment } from '@/types';

const ROW_STATUS_CLASSES: Record<RowStatus, string> = {
  risk:        'bg-rose-500/5 dark:bg-rose-500/8 hover:bg-rose-500/10',
  opportunity: 'bg-teal-500/5 dark:bg-teal-500/8 hover:bg-teal-500/10',
  pending:     'bg-amber-500/5 dark:bg-amber-500/8 hover:bg-amber-500/10',
  warning:     'bg-orange-500/5 dark:bg-orange-500/8 hover:bg-orange-500/10',
  neutral:     '',
};

export function getRowStatusClass(status: RowStatus): string {
  return ROW_STATUS_CLASSES[status] ?? '';
}

export function getCustomerRowStatus(customer: Customer): RowStatus {
  if (customer.smaStatus === 'sma-1' || customer.smaStatus === 'sma-2') return 'risk';
  if (customer.smaStatus === 'sma-0') return 'warning';
  if (customer.raroc < 12) return 'pending';
  if (customer.churnProbability > 0.3) return 'warning';
  return 'neutral';
}

export function getCommitmentRowStatus(commitment: Commitment): RowStatus {
  if (commitment.status === 'red') return 'risk';
  if (commitment.status === 'amber') return 'pending';
  return 'neutral';
}
