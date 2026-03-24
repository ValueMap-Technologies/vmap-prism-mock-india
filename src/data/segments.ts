// ==========================================
// ValueMap Prism - SME Segment Data
// Single segment with 36-month monthly data
// ==========================================

import type { MonthlyData, SegmentData } from '@/types';
import { CUSTOMERS } from './customers';

// --------------- Constants ---------------

const MONTHS_36: string[] = [];
const FY_LABELS = [
  { year: 2023, months: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] },
  { year: 2024, months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] },
  { year: 2025, months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] },
  { year: 2026, months: ['Jan', 'Feb', 'Mar'] },
];
for (const fy of FY_LABELS) {
  for (const m of fy.months) {
    MONTHS_36.push(`${m} ${fy.year}`);
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

// --------------- Aggregate monthly data from all 25 customers ---------------

function buildSegmentMonthlyData(): MonthlyData[] {
  return MONTHS_36.map((_month, i) => {
    const agg = CUSTOMERS.reduce(
      (acc, c) => {
        const m = c.monthlyData[i];
        if (!m) return acc;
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
      { revenue: 0, costOfFunds: 0, operatingCost: 0, riskCost: 0, netIncome: 0, feeIncome: 0, interestIncome: 0 },
    );

    const assetBase = agg.revenue * 12;
    return {
      month: MONTHS_36[i],
      revenue: round2(agg.revenue),
      costOfFunds: round2(agg.costOfFunds),
      operatingCost: round2(agg.operatingCost),
      riskCost: round2(agg.riskCost),
      netIncome: round2(agg.netIncome),
      nim: round2(((agg.revenue - agg.costOfFunds) / assetBase) * 100),
      raroc: round2((agg.netIncome / (assetBase * 0.3)) * 100),
      roa: round2((agg.netIncome / assetBase) * 100),
      roe: round2((agg.netIncome / (assetBase * 0.12)) * 100),
      feeIncome: round2(agg.feeIncome),
      interestIncome: round2(agg.interestIncome),
    };
  });
}

// --------------- Build segment ---------------

function buildSegment(): SegmentData {
  const monthlyData = buildSegmentMonthlyData();

  // Annual totals from monthly sums
  const totals = monthlyData.reduce(
    (acc, m) => ({
      revenue: acc.revenue + m.revenue,
      costOfFunds: acc.costOfFunds + m.costOfFunds,
      operatingCost: acc.operatingCost + m.operatingCost,
      riskCost: acc.riskCost + m.riskCost,
      netIncome: acc.netIncome + m.netIncome,
    }),
    { revenue: 0, costOfFunds: 0, operatingCost: 0, riskCost: 0, netIncome: 0 },
  );

  // Annualise from 36 months (3 years)
  const annualRevenue = round2(totals.revenue / 3);
  const annualCoF = round2(totals.costOfFunds / 3);
  const annualOpCost = round2(totals.operatingCost / 3);
  const annualRiskCost = round2(totals.riskCost / 3);
  const annualNI = round2(totals.netIncome / 3);
  const assetBase = annualRevenue * 12;

  return {
    id: 'sme',
    name: 'SME Banking',
    revenue: annualRevenue,
    costOfFunds: annualCoF,
    operatingCost: annualOpCost,
    riskCost: annualRiskCost,
    netIncome: annualNI,
    customerCount: 25,
    productCount: 10,
    raroc: round2((annualNI / (assetBase * 0.3)) * 100),
    roa: round2((annualNI / assetBase) * 100),
    roe: round2((annualNI / (assetBase * 0.12)) * 100),
    nim: round2(((annualRevenue - annualCoF) / assetBase) * 100),
    monthlyData,
  };
}

export const SEGMENTS: SegmentData[] = [buildSegment()];

// --------------- Helpers ---------------

export function getSegment(id: string): SegmentData | undefined {
  return SEGMENTS.find((s) => s.id === id);
}

export function getTotalKPIs() {
  const seg = SEGMENTS[0];
  return {
    revenue: seg.revenue,
    costOfFunds: seg.costOfFunds,
    operatingCost: seg.operatingCost,
    riskCost: seg.riskCost,
    netIncome: seg.netIncome,
    customerCount: seg.customerCount,
    productCount: seg.productCount,
    raroc: seg.raroc,
    roa: seg.roa,
    roe: seg.roe,
    nim: seg.nim,
  };
}
