export function formatCurrency(value: number, compact = false): string {
  if (compact) {
    if (value >= 1000) return `₹${(value / 1000).toFixed(1)}B`;
    if (value >= 1) return `₹${value.toFixed(1)}M`;
    return `₹${(value * 1000).toFixed(0)}K`;
  }
  return `₹${value.toFixed(2)}M`;
}

export function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`;
}

export function formatBps(value: number): string {
  return `${value > 0 ? '+' : ''}${value} bps`;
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
