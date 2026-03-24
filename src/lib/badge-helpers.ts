// ==========================================
// Badge variant helpers for banking domain
// Maps domain values to semantic badge variants
// ==========================================

import type { SeasonalArchetype, CommitmentStatus, AlertSeverity } from '@/types';

type BadgeVariant = 'risk-high' | 'risk-medium' | 'opportunity' | 'sma' | 'seasonal' | 'pricing' | 'default' | 'secondary' | 'destructive' | 'outline';

export function getRiskBadgeVariant(riskBand: string): BadgeVariant {
  if (riskBand === 'BBB-' || riskBand === 'BBB') return 'risk-high';
  if (riskBand === 'BBB+') return 'risk-medium';
  return 'opportunity'; // A, A- = good
}

export function getSMABadgeVariant(smaStatus: string): BadgeVariant {
  if (smaStatus === 'sma-2') return 'risk-high';
  if (smaStatus === 'sma-1') return 'risk-high';
  if (smaStatus === 'sma-0') return 'sma';
  return 'opportunity'; // regular
}

export function getArchetypeBadgeVariant(_archetype: SeasonalArchetype): BadgeVariant {
  return 'seasonal';
}

export function getCommitmentBadgeVariant(status: CommitmentStatus): BadgeVariant {
  if (status === 'red') return 'risk-high';
  if (status === 'amber') return 'risk-medium';
  return 'opportunity'; // green
}

export function getSeverityBadgeVariant(severity: AlertSeverity): BadgeVariant {
  if (severity === 'critical') return 'destructive';
  if (severity === 'high') return 'risk-high';
  if (severity === 'medium') return 'risk-medium';
  return 'secondary'; // low
}

export function getPriceSensitivityBadgeVariant(sensitivity: string): BadgeVariant {
  if (sensitivity === 'highly-sensitive') return 'risk-high';
  if (sensitivity === 'moderate') return 'risk-medium';
  return 'pricing'; // inelastic
}
