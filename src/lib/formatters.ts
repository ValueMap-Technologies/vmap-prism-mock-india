/**
 * Format currency values with proper abbreviation.
 * Uses ₹ prefix with M (millions), B (billions), K (thousands).
 * Compact mode: ₹2,458.3M — with comma grouping for readability.
 */
export function formatCurrency(value: number, compact = false): string {
  if (compact) {
    if (value >= 1000) {
      const b = value / 1000;
      return `₹${formatNum(b, 1)}B`;
    }
    if (value >= 1) {
      return `₹${formatNum(value, 1)}M`;
    }
    return `₹${formatNum(value * 1000, 0)}K`;
  }
  return `₹${formatNum(value, 2)}M`;
}

/**
 * Format percentage with consistent decimal places.
 */
export function formatPercent(value: number): string {
  return `${formatNum(value, 2)}%`;
}

export function formatBps(value: number): string {
  return `${value > 0 ? '+' : ''}${value} bps`;
}

/**
 * Format integer count with Indian-style comma grouping.
 */
export function formatCount(value: number): string {
  return new Intl.NumberFormat('en-IN').format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-IN').format(value);
}

export function formatDelta(current: number, previous: number): { value: string; isPositive: boolean; direction: 'up' | 'down' | 'flat' } {
  const delta = current - previous;
  const pctChange = previous !== 0 ? (delta / previous) * 100 : 0;
  return {
    value: `${pctChange >= 0 ? '+' : ''}${pctChange.toFixed(1)}%`,
    isPositive: pctChange >= 0,
    direction: pctChange > 0.5 ? 'up' : pctChange < -0.5 ? 'down' : 'flat',
  };
}

/** Format a number with comma grouping and fixed decimals. */
function formatNum(value: number, decimals: number): string {
  const parts = value.toFixed(decimals).split('.');
  // Add comma grouping to integer part
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return parts.join('.');
}
