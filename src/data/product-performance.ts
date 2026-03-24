// ==========================================
// ValueMap Prism - Product Performance Data
// 10 products x 36 months
// ==========================================

import type { MonthlyData, ProductPerformance, ProductGroupType, ProductCode, EntitlementStatus } from '@/types';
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

// --------------- Seeded random ---------------

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// --------------- Product config ---------------

interface ProductConfig {
  id: ProductCode;
  name: string;
  group: ProductGroupType;
  entitlement: EntitlementStatus;
  baseRevenue: number;     // ₹M annual
  cofRatio: number;
  opCostRatio: number;
  riskCostRatio: number;
  volume: number;          // ₹Cr
  yield: number;           // %
  feeShare: number;        // fraction of revenue
  seed: number;
  growth: number;          // annual growth rate
}

const PRODUCT_CONFIGS: ProductConfig[] = [
  // Entitled
  { id: 'TL',  name: 'Term Loan',             group: 'assets',              entitlement: 'entitled', baseRevenue: 185, cofRatio: 0.44, opCostRatio: 0.12, riskCostRatio: 0.13, volume: 180, yield: 10.5,  feeShare: 0.15, seed: 5001, growth: 0.07 },
  { id: 'CC',  name: 'Cash Credit',           group: 'assets',              entitlement: 'entitled', baseRevenue: 105, cofRatio: 0.42, opCostRatio: 0.15, riskCostRatio: 0.14, volume: 95,  yield: 11.25, feeShare: 0.12, seed: 5002, growth: 0.05 },
  { id: 'OD',  name: 'Overdraft',             group: 'assets',              entitlement: 'entitled', baseRevenue: 72,  cofRatio: 0.40, opCostRatio: 0.18, riskCostRatio: 0.15, volume: 65,  yield: 12.0,  feeShare: 0.10, seed: 5003, growth: 0.04 },
  // Context
  { id: 'CA',  name: 'Current Account',       group: 'liabilities',         entitlement: 'context',  baseRevenue: 42,  cofRatio: 0.05, opCostRatio: 0.35, riskCostRatio: 0.02, volume: 120, yield: 0,     feeShare: 0.80, seed: 5004, growth: 0.08 },
  { id: 'SA',  name: 'Savings Account',       group: 'liabilities',         entitlement: 'context',  baseRevenue: 35,  cofRatio: 0.45, opCostRatio: 0.25, riskCostRatio: 0.02, volume: 85,  yield: 3.5,   feeShare: 0.40, seed: 5005, growth: 0.06 },
  { id: 'TD',  name: 'Term Deposit',          group: 'liabilities',         entitlement: 'context',  baseRevenue: 98,  cofRatio: 0.72, opCostRatio: 0.08, riskCostRatio: 0.01, volume: 145, yield: 7.0,   feeShare: 0.05, seed: 5006, growth: 0.05 },
  { id: 'LC',  name: 'Letter of Credit',      group: 'trade-finance',       entitlement: 'context',  baseRevenue: 28,  cofRatio: 0.14, opCostRatio: 0.30, riskCostRatio: 0.12, volume: 62,  yield: 1.5,   feeShare: 0.85, seed: 5007, growth: 0.06 },
  { id: 'BG',  name: 'Bank Guarantee',        group: 'trade-finance',       entitlement: 'context',  baseRevenue: 22,  cofRatio: 0.10, opCostRatio: 0.28, riskCostRatio: 0.14, volume: 48,  yield: 1.75,  feeShare: 0.88, seed: 5008, growth: 0.05 },
  { id: 'FX',  name: 'Foreign Exchange',      group: 'transaction-banking', entitlement: 'context',  baseRevenue: 18,  cofRatio: 0.08, opCostRatio: 0.32, riskCostRatio: 0.08, volume: 95,  yield: 0.4,   feeShare: 0.90, seed: 5009, growth: 0.07 },
  { id: 'FTF', name: 'Funded Trade Finance',  group: 'trade-finance',       entitlement: 'context',  baseRevenue: 15,  cofRatio: 0.46, opCostRatio: 0.16, riskCostRatio: 0.12, volume: 35,  yield: 9.0,   feeShare: 0.20, seed: 5010, growth: 0.06 },
];

// --------------- Generate monthly data per product ---------------

function generateProductMonthly(config: ProductConfig): MonthlyData[] {
  const rand = seededRandom(config.seed);
  const monthlyBase = config.baseRevenue / 12;

  return MONTHS_36.map((month, i) => {
    const yearIdx = Math.floor(i / 12);
    const trendMultiplier = 1 + config.growth * yearIdx;
    const noise = 1 + (rand() - 0.5) * 0.06;

    const revenue = round2(monthlyBase * trendMultiplier * noise);
    const costOfFunds = round2(revenue * config.cofRatio * (1 + (rand() - 0.5) * 0.04));
    const operatingCost = round2(revenue * config.opCostRatio * (1 + (rand() - 0.5) * 0.04));
    const riskCost = round2(revenue * config.riskCostRatio * (1 + (rand() - 0.5) * 0.08));
    const netIncome = round2(revenue - costOfFunds - operatingCost - riskCost);
    const feeIncome = round2(revenue * config.feeShare);
    const interestIncome = round2(revenue * (1 - config.feeShare));

    const assetBase = revenue * 12;
    return {
      month,
      revenue,
      costOfFunds,
      operatingCost,
      riskCost,
      netIncome,
      nim: round2(((revenue - costOfFunds) / assetBase) * 100),
      raroc: round2((netIncome / (assetBase * 0.3)) * 100),
      roa: round2((netIncome / assetBase) * 100),
      roe: round2((netIncome / (assetBase * 0.12)) * 100),
      feeIncome,
      interestIncome,
    };
  });
}

// --------------- Build product performance ---------------

function buildProductPerformance(): ProductPerformance[] {
  return PRODUCT_CONFIGS.map((config) => {
    const monthlyData = generateProductMonthly(config);

    // Aggregate annual averages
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

    const annualRev = round2(totals.revenue / 3);
    const annualNI = round2(totals.netIncome / 3);
    const assetBase = annualRev * 12;
    const customerCount = CUSTOMERS.filter((c) => c.products.includes(config.id)).length;

    return {
      productId: config.id,
      productName: config.name,
      group: config.group,
      entitlement: config.entitlement,
      revenue: annualRev,
      costOfFunds: round2(totals.costOfFunds / 3),
      operatingCost: round2(totals.operatingCost / 3),
      riskCost: round2(totals.riskCost / 3),
      netIncome: annualNI,
      volume: config.volume,
      yield: config.yield,
      raroc: round2((annualNI / (assetBase * 0.3)) * 100),
      nim: round2(((annualRev - round2(totals.costOfFunds / 3)) / assetBase) * 100),
      customerCount,
      monthlyData,
    };
  });
}

export const PRODUCT_PERFORMANCE: ProductPerformance[] = buildProductPerformance();

// --------------- Helpers ---------------

export function getProductPerformance(productId: ProductCode): ProductPerformance | undefined {
  return PRODUCT_PERFORMANCE.find((p) => p.productId === productId);
}

export function getProductGroupPerformance(groupId: ProductGroupType): ProductPerformance[] {
  return PRODUCT_PERFORMANCE.filter((p) => p.group === groupId);
}

export function getGroupAggregatedKPIs(groupId: ProductGroupType) {
  const products = getProductGroupPerformance(groupId);
  return products.reduce(
    (acc, p) => ({
      revenue: round2(acc.revenue + p.revenue),
      costOfFunds: round2(acc.costOfFunds + p.costOfFunds),
      operatingCost: round2(acc.operatingCost + p.operatingCost),
      riskCost: round2(acc.riskCost + p.riskCost),
      netIncome: round2(acc.netIncome + p.netIncome),
      volume: round2(acc.volume + p.volume),
      customerCount: acc.customerCount + p.customerCount,
    }),
    { revenue: 0, costOfFunds: 0, operatingCost: 0, riskCost: 0, netIncome: 0, volume: 0, customerCount: 0 },
  );
}

export function getEntitledProductPerformance(): ProductPerformance[] {
  return PRODUCT_PERFORMANCE.filter((p) => p.entitlement === 'entitled');
}
