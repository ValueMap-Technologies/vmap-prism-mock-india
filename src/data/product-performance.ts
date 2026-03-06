import { MonthlyData, ProductPerformance, ProductGroupType } from '@/types';

const MONTHS = ['Apr 2024', 'May 2024', 'Jun 2024', 'Jul 2024', 'Aug 2024', 'Sep 2024', 'Oct 2024', 'Nov 2024', 'Dec 2024', 'Jan 2025', 'Feb 2025', 'Mar 2025'];

function genMonthly(baseRev: number, cofRatio: number, opRatio: number, riskRatio: number, growth: number): MonthlyData[] {
  return MONTHS.map((month, i) => {
    const f = 1 + (growth * i / 12) + (Math.sin(i * 0.7) * 0.02);
    const revenue = Math.round(baseRev * f * 10) / 10;
    const costOfFunds = Math.round(revenue * cofRatio * 10) / 10;
    const operatingCost = Math.round(revenue * opRatio * 10) / 10;
    const riskCost = Math.round(revenue * riskRatio * (1 + Math.random() * 0.08 - 0.04) * 10) / 10;
    const netIncome = Math.round((revenue - costOfFunds - operatingCost - riskCost) * 10) / 10;
    return {
      month, revenue, costOfFunds, operatingCost, riskCost, netIncome,
      interestIncome: Math.round(revenue * 0.7 * 10) / 10,
      feeIncome: Math.round(revenue * 0.3 * 10) / 10,
      nim: Math.round(((revenue - costOfFunds) / (revenue * 8)) * 100 * 100) / 100,
      raroc: Math.round((netIncome / (revenue * 3.5)) * 100 * 100) / 100,
      roa: Math.round((netIncome / (revenue * 12)) * 100 * 100) / 100,
      roe: Math.round((netIncome / (revenue * 1.8)) * 100 * 100) / 100,
    };
  });
}

export const PRODUCT_PERFORMANCE: ProductPerformance[] = [
  // Assets
  { productId: 'wcl', productName: 'Working Capital Loan', group: 'assets', revenue: 415, costOfFunds: 195, operatingCost: 62, riskCost: 52, netIncome: 106, volume: 4500, yield: 9.25, raroc: 14.8, nim: 3.42, customerCount: 22, monthlyData: genMonthly(34.5, 0.47, 0.15, 0.125, 0.07) },
  { productId: 'term-loan', productName: 'Term Loan', group: 'assets', revenue: 651, costOfFunds: 285, operatingCost: 78, riskCost: 82, netIncome: 206, volume: 6200, yield: 10.5, raroc: 16.2, nim: 3.80, customerCount: 18, monthlyData: genMonthly(54.2, 0.44, 0.12, 0.126, 0.08) },
  { productId: 'overdraft', productName: 'Overdraft Facility', group: 'assets', revenue: 216, costOfFunds: 88, operatingCost: 38, riskCost: 32, netIncome: 58, volume: 1800, yield: 12.0, raroc: 13.5, nim: 4.72, customerCount: 28, monthlyData: genMonthly(18, 0.41, 0.18, 0.148, 0.05) },
  { productId: 'mortgage', productName: 'Mortgage / Home Loan', group: 'assets', revenue: 722, costOfFunds: 352, operatingCost: 85, riskCost: 58, netIncome: 227, volume: 8500, yield: 8.5, raroc: 18.5, nim: 3.10, customerCount: 42, monthlyData: genMonthly(60.2, 0.49, 0.12, 0.08, 0.09) },
  { productId: 'personal-loan', productName: 'Personal Loan', group: 'assets', revenue: 308, costOfFunds: 110, operatingCost: 52, riskCost: 65, netIncome: 81, volume: 2200, yield: 14.0, raroc: 12.8, nim: 5.65, customerCount: 35, monthlyData: genMonthly(25.7, 0.36, 0.17, 0.21, 0.06) },
  { productId: 'auto-loan', productName: 'Auto Loan', group: 'assets', revenue: 146, costOfFunds: 62, operatingCost: 22, riskCost: 18, netIncome: 44, volume: 1500, yield: 9.75, raroc: 15.2, nim: 3.65, customerCount: 28, monthlyData: genMonthly(12.2, 0.42, 0.15, 0.123, 0.08) },
  // Liabilities
  { productId: 'casa', productName: 'CASA', group: 'liabilities', revenue: 420, costOfFunds: 168, operatingCost: 95, riskCost: 5, netIncome: 152, volume: 12000, yield: 3.5, raroc: 22.5, nim: 1.85, customerCount: 85, monthlyData: genMonthly(35, 0.40, 0.23, 0.012, 0.10) },
  { productId: 'fixed-deposit', productName: 'Fixed Deposit', group: 'liabilities', revenue: 665, costOfFunds: 475, operatingCost: 55, riskCost: 3, netIncome: 132, volume: 9500, yield: 7.0, raroc: 18.8, nim: 1.48, customerCount: 60, monthlyData: genMonthly(55.4, 0.71, 0.08, 0.005, 0.06) },
  { productId: 'recurring-deposit', productName: 'Recurring Deposit', group: 'liabilities', revenue: 78, costOfFunds: 52, operatingCost: 12, riskCost: 1, netIncome: 13, volume: 1200, yield: 6.5, raroc: 15.2, nim: 1.35, customerCount: 25, monthlyData: genMonthly(6.5, 0.67, 0.15, 0.013, 0.05) },
  { productId: 'savings-premium', productName: 'Premium Savings', group: 'liabilities', revenue: 160, costOfFunds: 96, operatingCost: 28, riskCost: 2, netIncome: 34, volume: 3200, yield: 5.0, raroc: 16.5, nim: 1.25, customerCount: 20, monthlyData: genMonthly(13.3, 0.60, 0.18, 0.013, 0.08) },
  // Trade Finance
  { productId: 'letter-of-credit', productName: 'Letter of Credit', group: 'trade-finance', revenue: 57, costOfFunds: 8, operatingCost: 18, riskCost: 8, netIncome: 23, volume: 3800, yield: 1.5, raroc: 15.8, nim: 0.85, customerCount: 15, monthlyData: genMonthly(4.75, 0.14, 0.32, 0.14, 0.06) },
  { productId: 'bank-guarantee', productName: 'Bank Guarantee', group: 'trade-finance', revenue: 45.5, costOfFunds: 5, operatingCost: 14, riskCost: 9, netIncome: 17.5, volume: 2600, yield: 1.75, raroc: 14.2, nim: 1.05, customerCount: 12, monthlyData: genMonthly(3.8, 0.11, 0.31, 0.198, 0.05) },
  { productId: 'bills-discounting', productName: 'Bills Discounting', group: 'trade-finance', revenue: 119, costOfFunds: 52, operatingCost: 22, riskCost: 15, netIncome: 30, volume: 1400, yield: 8.5, raroc: 12.8, nim: 3.12, customerCount: 10, monthlyData: genMonthly(9.9, 0.44, 0.18, 0.126, 0.04) },
  { productId: 'export-finance', productName: 'Export Finance', group: 'trade-finance', revenue: 147, costOfFunds: 62, operatingCost: 28, riskCost: 18, netIncome: 39, volume: 2100, yield: 7.0, raroc: 13.5, nim: 2.72, customerCount: 8, monthlyData: genMonthly(12.25, 0.42, 0.19, 0.122, 0.06) },
  // Transaction Banking
  { productId: 'cash-management', productName: 'Cash Management', group: 'transaction-banking', revenue: 45, costOfFunds: 5, operatingCost: 18, riskCost: 2, netIncome: 20, volume: 15000, yield: 0.3, raroc: 25.5, nim: 0.18, customerCount: 25, monthlyData: genMonthly(3.75, 0.11, 0.40, 0.044, 0.08) },
  { productId: 'payments', productName: 'Payments & Transfers', group: 'transaction-banking', revenue: 37.5, costOfFunds: 3, operatingCost: 15, riskCost: 1, netIncome: 18.5, volume: 25000, yield: 0.15, raroc: 28.2, nim: 0.12, customerCount: 65, monthlyData: genMonthly(3.12, 0.08, 0.40, 0.027, 0.10) },
  { productId: 'collections', productName: 'Collections', group: 'transaction-banking', revenue: 16, costOfFunds: 2, operatingCost: 6, riskCost: 1, netIncome: 7, volume: 8000, yield: 0.2, raroc: 22.8, nim: 0.14, customerCount: 18, monthlyData: genMonthly(1.33, 0.125, 0.375, 0.063, 0.07) },
  { productId: 'escrow', productName: 'Escrow Services', group: 'transaction-banking', revenue: 12.5, costOfFunds: 1.5, operatingCost: 4.5, riskCost: 0.5, netIncome: 6, volume: 2500, yield: 0.5, raroc: 24.5, nim: 0.28, customerCount: 5, monthlyData: genMonthly(1.04, 0.12, 0.36, 0.04, 0.06) },
  // Investment Products
  { productId: 'mutual-funds', productName: 'Mutual Fund Distribution', group: 'investment-products', revenue: 54, costOfFunds: 5, operatingCost: 18, riskCost: 2, netIncome: 29, volume: 4500, yield: 1.2, raroc: 30.5, nim: 0.72, customerCount: 35, monthlyData: genMonthly(4.5, 0.09, 0.33, 0.037, 0.12) },
  { productId: 'bonds', productName: 'Bond Distribution', group: 'investment-products', revenue: 25.6, costOfFunds: 3, operatingCost: 8, riskCost: 1.5, netIncome: 13.1, volume: 3200, yield: 0.8, raroc: 26.8, nim: 0.46, customerCount: 15, monthlyData: genMonthly(2.13, 0.12, 0.31, 0.059, 0.10) },
  { productId: 'wealth-management', productName: 'Wealth Management', group: 'investment-products', revenue: 102, costOfFunds: 12, operatingCost: 35, riskCost: 5, netIncome: 50, volume: 6800, yield: 1.5, raroc: 28.5, nim: 0.85, customerCount: 18, monthlyData: genMonthly(8.5, 0.12, 0.34, 0.049, 0.11) },
  // Ancillary
  { productId: 'forex', productName: 'Foreign Exchange', group: 'ancillary-services', revenue: 30, costOfFunds: 2, operatingCost: 10, riskCost: 3, netIncome: 15, volume: 7500, yield: 0.4, raroc: 22.5, nim: 0.24, customerCount: 30, monthlyData: genMonthly(2.5, 0.07, 0.33, 0.10, 0.08) },
  { productId: 'insurance', productName: 'Bancassurance', group: 'ancillary-services', revenue: 45, costOfFunds: 2, operatingCost: 15, riskCost: 5, netIncome: 23, volume: 1800, yield: 2.5, raroc: 25.8, nim: 1.52, customerCount: 22, monthlyData: genMonthly(3.75, 0.04, 0.33, 0.111, 0.09) },
  { productId: 'locker', productName: 'Safe Deposit Locker', group: 'ancillary-services', revenue: 2.5, costOfFunds: 0, operatingCost: 1.5, riskCost: 0, netIncome: 1, volume: 50, yield: 0, raroc: 35.0, nim: 0, customerCount: 45, monthlyData: genMonthly(0.21, 0, 0.60, 0, 0.03) },
];

export function getProductPerformance(productId: string): ProductPerformance | undefined {
  return PRODUCT_PERFORMANCE.find((p) => p.productId === productId);
}

export function getProductGroupPerformance(groupId: ProductGroupType): ProductPerformance[] {
  return PRODUCT_PERFORMANCE.filter((p) => p.group === groupId);
}

export function getGroupAggregatedKPIs(groupId: ProductGroupType) {
  const products = getProductGroupPerformance(groupId);
  return products.reduce(
    (acc, p) => ({
      revenue: acc.revenue + p.revenue,
      costOfFunds: acc.costOfFunds + p.costOfFunds,
      operatingCost: acc.operatingCost + p.operatingCost,
      riskCost: acc.riskCost + p.riskCost,
      netIncome: acc.netIncome + p.netIncome,
      volume: acc.volume + p.volume,
      customerCount: acc.customerCount + p.customerCount,
    }),
    { revenue: 0, costOfFunds: 0, operatingCost: 0, riskCost: 0, netIncome: 0, volume: 0, customerCount: 0 }
  );
}
