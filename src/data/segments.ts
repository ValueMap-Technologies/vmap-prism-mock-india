import { MonthlyData, SegmentData } from '@/types';

const MONTHS = ['Apr 2024', 'May 2024', 'Jun 2024', 'Jul 2024', 'Aug 2024', 'Sep 2024', 'Oct 2024', 'Nov 2024', 'Dec 2024', 'Jan 2025', 'Feb 2025', 'Mar 2025'];

function generateMonthlyData(baseRevenue: number, baseCof: number, baseOpCost: number, baseRiskCost: number, growthRate: number): MonthlyData[] {
  return MONTHS.map((month, i) => {
    const factor = 1 + (growthRate * i / 12) + (Math.sin(i * 0.8) * 0.03);
    const revenue = Math.round(baseRevenue * factor * 10) / 10;
    const costOfFunds = Math.round(baseCof * factor * 10) / 10;
    const operatingCost = Math.round(baseOpCost * (1 + growthRate * i / 24) * 10) / 10;
    const riskCost = Math.round(baseRiskCost * (1 + Math.random() * 0.1 - 0.05) * 10) / 10;
    const netIncome = Math.round((revenue - costOfFunds - operatingCost - riskCost) * 10) / 10;
    const interestIncome = Math.round(revenue * 0.65 * 10) / 10;
    const feeIncome = Math.round(revenue * 0.35 * 10) / 10;
    return {
      month,
      revenue,
      costOfFunds,
      operatingCost,
      riskCost,
      netIncome,
      nim: Math.round(((revenue - costOfFunds) / (revenue * 8)) * 100 * 100) / 100,
      raroc: Math.round((netIncome / (revenue * 3.5)) * 100 * 100) / 100,
      roa: Math.round((netIncome / (revenue * 12)) * 100 * 100) / 100,
      roe: Math.round((netIncome / (revenue * 1.8)) * 100 * 100) / 100,
      feeIncome,
      interestIncome,
    };
  });
}

export const SEGMENTS: SegmentData[] = [
  {
    id: 'corporate',
    name: 'Corporate Banking',
    revenue: 1580,
    costOfFunds: 680,
    operatingCost: 320,
    riskCost: 185,
    netIncome: 395,
    customerCount: 13,
    productCount: 18,
    raroc: 16.8,
    roa: 1.45,
    roe: 14.2,
    nim: 3.85,
    monthlyData: generateMonthlyData(132, 57, 27, 15.5, 0.08),
  },
  {
    id: 'sme',
    name: 'SME Banking',
    revenue: 420,
    costOfFunds: 175,
    operatingCost: 105,
    riskCost: 62,
    netIncome: 78,
    customerCount: 12,
    productCount: 15,
    raroc: 13.2,
    roa: 1.15,
    roe: 11.8,
    nim: 3.45,
    monthlyData: generateMonthlyData(35, 14.5, 8.8, 5.2, 0.06),
  },
  {
    id: 'retail',
    name: 'Retail Banking',
    revenue: 285,
    costOfFunds: 95,
    operatingCost: 82,
    riskCost: 38,
    netIncome: 70,
    customerCount: 14,
    productCount: 16,
    raroc: 18.5,
    roa: 1.62,
    roe: 16.5,
    nim: 4.15,
    monthlyData: generateMonthlyData(23.8, 7.9, 6.8, 3.2, 0.10),
  },
  {
    id: 'investment',
    name: 'Investment Banking',
    revenue: 174,
    costOfFunds: 42,
    operatingCost: 48,
    riskCost: 12,
    netIncome: 72,
    customerCount: 5,
    productCount: 8,
    raroc: 28.2,
    roa: 2.85,
    roe: 24.5,
    nim: 5.20,
    monthlyData: generateMonthlyData(14.5, 3.5, 4, 1, 0.12),
  },
];

export function getSegment(id: string): SegmentData | undefined {
  return SEGMENTS.find((s) => s.id === id);
}

export function getTotalKPIs() {
  const totals = SEGMENTS.reduce(
    (acc, s) => ({
      revenue: acc.revenue + s.revenue,
      costOfFunds: acc.costOfFunds + s.costOfFunds,
      operatingCost: acc.operatingCost + s.operatingCost,
      riskCost: acc.riskCost + s.riskCost,
      netIncome: acc.netIncome + s.netIncome,
      customerCount: acc.customerCount + s.customerCount,
    }),
    { revenue: 0, costOfFunds: 0, operatingCost: 0, riskCost: 0, netIncome: 0, customerCount: 0 }
  );

  return {
    ...totals,
    raroc: Math.round((totals.netIncome / (totals.revenue * 3.5)) * 100 * 100) / 100,
    roa: Math.round((totals.netIncome / (totals.revenue * 12)) * 100 * 100) / 100,
    roe: Math.round((totals.netIncome / (totals.revenue * 1.8)) * 100 * 100) / 100,
    nim: Math.round(((totals.revenue - totals.costOfFunds) / (totals.revenue * 8)) * 100 * 100) / 100,
  };
}

export function getEnterpriseMonthlyData(): MonthlyData[] {
  return MONTHS.map((month, i) => {
    const merged = SEGMENTS.reduce(
      (acc, seg) => {
        const m = seg.monthlyData[i];
        return {
          revenue: acc.revenue + m.revenue,
          costOfFunds: acc.costOfFunds + m.costOfFunds,
          operatingCost: acc.operatingCost + m.operatingCost,
          riskCost: acc.riskCost + m.riskCost,
          netIncome: acc.netIncome + m.netIncome,
          feeIncome: acc.feeIncome + m.feeIncome,
          interestIncome: acc.interestIncome + m.interestIncome,
        };
      },
      { revenue: 0, costOfFunds: 0, operatingCost: 0, riskCost: 0, netIncome: 0, feeIncome: 0, interestIncome: 0 }
    );
    return {
      month,
      ...merged,
      nim: Math.round(((merged.revenue - merged.costOfFunds) / (merged.revenue * 8)) * 100 * 100) / 100,
      raroc: Math.round((merged.netIncome / (merged.revenue * 3.5)) * 100 * 100) / 100,
      roa: Math.round((merged.netIncome / (merged.revenue * 12)) * 100 * 100) / 100,
      roe: Math.round((merged.netIncome / (merged.revenue * 1.8)) * 100 * 100) / 100,
    };
  });
}
