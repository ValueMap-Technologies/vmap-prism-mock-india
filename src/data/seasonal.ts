// ==========================================
// ValueMap Prism - Seasonal Patterns
// 5 archetype seasonal indices (Apr=0 .. Mar=11)
// ==========================================

import type { SeasonalArchetype, SeasonalPattern } from '@/types';

/**
 * Monthly indices centred on 1.0.
 * Index 0 = April, Index 11 = March.
 *
 * harvest-depositor:      peaks Oct-Dec (post-harvest), troughs Jun-Aug (monsoon)
 * q4-capex-spender:       peaks Jan-Mar (Q4 capex), troughs Apr-Jun
 * trade-cycle-trader:     peaks Sep-Nov (trade season), troughs Apr-May
 * festival-retailer:      peaks Oct-Nov (Diwali/festivals), secondary Dec, troughs Jan-Mar
 * steady-state-operator:  minimal variation (+-5%)
 */
export const SEASONAL_PATTERNS: SeasonalPattern[] = [
  {
    archetype: 'harvest-depositor',
    //            Apr   May   Jun   Jul   Aug   Sep   Oct   Nov   Dec   Jan   Feb   Mar
    monthlyIndices: [0.92, 0.88, 0.82, 0.80, 0.83, 0.95, 1.18, 1.22, 1.20, 1.08, 1.02, 1.10],
    peakMonths: ['Oct', 'Nov', 'Dec'],
    troughMonths: ['Jun', 'Jul', 'Aug'],
    amplitude: 0.42,
  },
  {
    archetype: 'q4-capex-spender',
    //            Apr   May   Jun   Jul   Aug   Sep   Oct   Nov   Dec   Jan   Feb   Mar
    monthlyIndices: [0.82, 0.84, 0.86, 0.90, 0.93, 0.96, 1.00, 1.02, 1.06, 1.14, 1.20, 1.27],
    peakMonths: ['Jan', 'Feb', 'Mar'],
    troughMonths: ['Apr', 'May', 'Jun'],
    amplitude: 0.45,
  },
  {
    archetype: 'trade-cycle-trader',
    //            Apr   May   Jun   Jul   Aug   Sep   Oct   Nov   Dec   Jan   Feb   Mar
    monthlyIndices: [0.84, 0.82, 0.88, 0.92, 0.96, 1.14, 1.20, 1.18, 1.06, 0.98, 1.00, 1.02],
    peakMonths: ['Sep', 'Oct', 'Nov'],
    troughMonths: ['Apr', 'May'],
    amplitude: 0.38,
  },
  {
    archetype: 'festival-retailer',
    //            Apr   May   Jun   Jul   Aug   Sep   Oct   Nov   Dec   Jan   Feb   Mar
    monthlyIndices: [0.88, 0.90, 0.92, 0.94, 0.96, 1.02, 1.22, 1.24, 1.10, 0.86, 0.88, 0.88],
    peakMonths: ['Oct', 'Nov'],
    troughMonths: ['Jan', 'Feb', 'Mar'],
    amplitude: 0.38,
  },
  {
    archetype: 'steady-state-operator',
    //            Apr   May   Jun   Jul   Aug   Sep   Oct   Nov   Dec   Jan   Feb   Mar
    monthlyIndices: [0.98, 0.99, 1.00, 1.01, 1.02, 1.01, 1.00, 0.99, 1.01, 1.02, 0.99, 0.98],
    peakMonths: ['Jul', 'Aug', 'Jan'],
    troughMonths: ['Apr', 'Mar'],
    amplitude: 0.04,
  },
];

// --------------- Helpers ---------------

export function getPatternForArchetype(archetype: SeasonalArchetype): SeasonalPattern | undefined {
  return SEASONAL_PATTERNS.find((p) => p.archetype === archetype);
}

/**
 * Return the seasonal index for a given archetype and fiscal-month offset (0=Apr .. 11=Mar).
 */
export function getSeasonalIndex(archetype: SeasonalArchetype, fiscalMonthIndex: number): number {
  const pattern = getPatternForArchetype(archetype);
  if (!pattern) return 1.0;
  return pattern.monthlyIndices[fiscalMonthIndex % 12];
}
