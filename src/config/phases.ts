// All features are Phase 1 for POC scope
export const CURRENT_PHASE = 1;

export function isPhaseEnabled(phase: number): boolean {
  return phase <= CURRENT_PHASE;
}

export const PHASE_LABELS: Record<number, string> = {
  1: 'POC — SME Profitability Intelligence',
};
