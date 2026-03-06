// Feature flag configuration for phased rollout
// Set NEXT_PUBLIC_PHASE env var to control which features are visible

export const CURRENT_PHASE = parseInt(process.env.NEXT_PUBLIC_PHASE || '1', 10);

export function isPhaseEnabled(phase: number): boolean {
  return phase <= CURRENT_PHASE;
}

export const PHASE_LABELS: Record<number, string> = {
  1: 'Revenue & Profitability',
  2: 'Proposals & Commitments',
  3: 'AI & Predictive Analytics',
  4: 'API & Integrations',
};
