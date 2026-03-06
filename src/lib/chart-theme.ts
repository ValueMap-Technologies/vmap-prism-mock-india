// Banking-grade color palette for charts
// Muted, professional tones inspired by Bloomberg/Reuters terminals

export const CHART_COLORS = {
  // Primary series colors — muted banking palette
  blue:       { base: '#2563a0', light: '#4a8bc7', faded: '#2563a020' },
  teal:       { base: '#0d7377', light: '#2a9fa3', faded: '#0d737720' },
  amber:      { base: '#b8860b', light: '#d4a332', faded: '#b8860b20' },
  slate:      { base: '#64748b', light: '#8899ab', faded: '#64748b20' },
  rose:       { base: '#b44554', light: '#d06878', faded: '#b4455420' },
  indigo:     { base: '#5b5ea6', light: '#7e81c4', faded: '#5b5ea620' },

  // Semantic colors
  revenue:    { base: '#2563a0', light: '#4a8bc7' },
  netIncome:  { base: '#0d7377', light: '#2a9fa3' },
  costOfFunds:{ base: '#b44554', light: '#d06878' },
  opCost:     { base: '#b8860b', light: '#d4a332' },
  riskCost:   { base: '#c4903a', light: '#dbb05c' },
  positive:   { base: '#0d7377', light: '#2a9fa3' },
  negative:   { base: '#b44554', light: '#d06878' },
  neutral:    { base: '#64748b', light: '#8899ab' },
};

// Ordered palette for pie/bar series
export const SERIES_PALETTE = [
  CHART_COLORS.blue.base,
  CHART_COLORS.teal.base,
  CHART_COLORS.amber.base,
  CHART_COLORS.indigo.base,
  CHART_COLORS.rose.base,
  CHART_COLORS.slate.base,
];

// Gradient pairs for bar/area charts [top, bottom]
export const GRADIENT_PAIRS: Record<string, [string, string]> = {
  revenue:     [CHART_COLORS.revenue.base, CHART_COLORS.revenue.light],
  netIncome:   [CHART_COLORS.netIncome.base, CHART_COLORS.netIncome.light],
  costOfFunds: [CHART_COLORS.costOfFunds.base, CHART_COLORS.costOfFunds.light],
  opCost:      [CHART_COLORS.opCost.base, CHART_COLORS.opCost.light],
  riskCost:    [CHART_COLORS.riskCost.base, CHART_COLORS.riskCost.light],
};

// Waterfall chart colors
export const WATERFALL_COLORS = {
  revenue:     [CHART_COLORS.revenue.base, CHART_COLORS.revenue.light],
  costOfFunds: [CHART_COLORS.costOfFunds.base, CHART_COLORS.costOfFunds.light],
  opCost:      [CHART_COLORS.opCost.base, CHART_COLORS.opCost.light],
  riskCost:    [CHART_COLORS.riskCost.base, CHART_COLORS.riskCost.light],
  netIncome:   [CHART_COLORS.netIncome.base, CHART_COLORS.netIncome.light],
};

// Theme-aware styles for ECharts
export function getChartTheme(isDark: boolean) {
  return {
    tooltip: {
      backgroundColor: isDark ? 'rgba(30, 41, 59, 0.95)' : 'rgba(255, 255, 255, 0.95)',
      borderColor: isDark ? '#334155' : '#e2e8f0',
      textStyle: { color: isDark ? '#e2e8f0' : '#334155', fontSize: 13 },
    },
    axisLine: { color: isDark ? '#334155' : '#e2e8f0' },
    axisLabel: { color: isDark ? '#94a3b8' : '#64748b' },
    splitLine: { color: isDark ? '#1e293b' : '#f1f5f9', type: 'dashed' as const },
    legend: { color: isDark ? '#94a3b8' : '#64748b' },
    labelColor: isDark ? '#cbd5e1' : '#475569',
    pieBorderColor: isDark ? '#1e293b' : '#ffffff',
  };
}
