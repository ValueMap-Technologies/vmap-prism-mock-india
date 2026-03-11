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
  { productId: 'wcl', productName: 'Working Capital Loan', group: 'assets', revenue: 145, costOfFunds: 68, operatingCost: 22, riskCost: 18, netIncome: 37, volume: 1200, yield: 9.25, raroc: 14.8, nim: 3.42, customerCount: 20, monthlyData: genMonthly(12.1, 0.47, 0.15, 0.125, 0.07) },
  { productId: 'term-loan', productName: 'Term Loan', group: 'assets', revenue: 210, costOfFunds: 92, operatingCost: 25, riskCost: 26, netIncome: 67, volume: 1800, yield: 10.5, raroc: 16.2, nim: 3.80, customerCount: 18, monthlyData: genMonthly(17.5, 0.44, 0.12, 0.126, 0.08) },
  { productId: 'overdraft', productName: 'Overdraft Facility', group: 'assets', revenue: 78, costOfFunds: 32, operatingCost: 14, riskCost: 12, netIncome: 20, volume: 650, yield: 12.0, raroc: 13.5, nim: 4.72, customerCount: 22, monthlyData: genMonthly(6.5, 0.41, 0.18, 0.148, 0.05) },
  { productId: 'mortgage', productName: 'Mortgage / Home Loan', group: 'assets', revenue: 212, costOfFunds: 104, operatingCost: 25, riskCost: 17, netIncome: 66, volume: 2500, yield: 8.5, raroc: 18.5, nim: 3.10, customerCount: 42, monthlyData: genMonthly(17.7, 0.49, 0.12, 0.08, 0.09) },
  { productId: 'personal-loan', productName: 'Personal Loan', group: 'assets', revenue: 112, costOfFunds: 40, operatingCost: 19, riskCost: 24, netIncome: 29, volume: 800, yield: 14.0, raroc: 12.8, nim: 5.65, customerCount: 35, monthlyData: genMonthly(9.3, 0.36, 0.17, 0.21, 0.06) },
  { productId: 'auto-loan', productName: 'Auto Loan', group: 'assets', revenue: 44, costOfFunds: 18, operatingCost: 7, riskCost: 5, netIncome: 14, volume: 450, yield: 9.75, raroc: 15.2, nim: 3.65, customerCount: 28, monthlyData: genMonthly(3.7, 0.42, 0.15, 0.123, 0.08) },
  // Liabilities
  { productId: 'casa', productName: 'CASA', group: 'liabilities', revenue: 133, costOfFunds: 53, operatingCost: 30, riskCost: 1.6, netIncome: 48.4, volume: 3800, yield: 3.5, raroc: 22.5, nim: 1.85, customerCount: 85, monthlyData: genMonthly(11.1, 0.40, 0.23, 0.012, 0.10) },
  { productId: 'fixed-deposit', productName: 'Fixed Deposit', group: 'liabilities', revenue: 196, costOfFunds: 139, operatingCost: 16, riskCost: 1, netIncome: 40, volume: 2800, yield: 7.0, raroc: 18.8, nim: 1.48, customerCount: 60, monthlyData: genMonthly(16.3, 0.71, 0.08, 0.005, 0.06) },
  { productId: 'recurring-deposit', productName: 'Recurring Deposit', group: 'liabilities', revenue: 26, costOfFunds: 17, operatingCost: 4, riskCost: 0.3, netIncome: 4.7, volume: 400, yield: 6.5, raroc: 15.2, nim: 1.35, customerCount: 15, monthlyData: genMonthly(2.2, 0.67, 0.15, 0.013, 0.05) },
  { productId: 'savings-premium', productName: 'Premium Savings', group: 'liabilities', revenue: 56, costOfFunds: 34, operatingCost: 10, riskCost: 0.7, netIncome: 11.3, volume: 1100, yield: 5.0, raroc: 16.5, nim: 1.25, customerCount: 12, monthlyData: genMonthly(4.7, 0.60, 0.18, 0.013, 0.08) },
  // Trade Finance
  { productId: 'letter-of-credit', productName: 'Letter of Credit', group: 'trade-finance', revenue: 6.8, costOfFunds: 1, operatingCost: 2.2, riskCost: 1, netIncome: 2.6, volume: 450, yield: 1.5, raroc: 15.8, nim: 0.85, customerCount: 8, monthlyData: genMonthly(0.57, 0.14, 0.32, 0.14, 0.06) },
  { productId: 'bank-guarantee', productName: 'Bank Guarantee', group: 'trade-finance', revenue: 5.6, costOfFunds: 0.6, operatingCost: 1.7, riskCost: 1.1, netIncome: 2.2, volume: 320, yield: 1.75, raroc: 14.2, nim: 1.05, customerCount: 6, monthlyData: genMonthly(0.47, 0.11, 0.31, 0.198, 0.05) },
  { productId: 'bills-discounting', productName: 'Bills Discounting', group: 'trade-finance', revenue: 15.3, costOfFunds: 6.7, operatingCost: 2.8, riskCost: 1.9, netIncome: 3.9, volume: 180, yield: 8.5, raroc: 12.8, nim: 3.12, customerCount: 5, monthlyData: genMonthly(1.28, 0.44, 0.18, 0.126, 0.04) },
  { productId: 'export-finance', productName: 'Export Finance', group: 'trade-finance', revenue: 10.5, costOfFunds: 4.4, operatingCost: 2.0, riskCost: 1.3, netIncome: 2.8, volume: 150, yield: 7.0, raroc: 13.5, nim: 2.72, customerCount: 3, monthlyData: genMonthly(0.88, 0.42, 0.19, 0.122, 0.06) },
  // Transaction Banking
  { productId: 'cash-management', productName: 'Cash Management', group: 'transaction-banking', revenue: 22, costOfFunds: 2.4, operatingCost: 8.8, riskCost: 1, netIncome: 9.8, volume: 7500, yield: 0.3, raroc: 25.5, nim: 0.18, customerCount: 15, monthlyData: genMonthly(1.83, 0.11, 0.40, 0.044, 0.08) },
  { productId: 'payments', productName: 'Payments & Transfers', group: 'transaction-banking', revenue: 18, costOfFunds: 1.4, operatingCost: 7.2, riskCost: 0.5, netIncome: 8.9, volume: 12000, yield: 0.15, raroc: 28.2, nim: 0.12, customerCount: 35, monthlyData: genMonthly(1.5, 0.08, 0.40, 0.027, 0.10) },
  { productId: 'collections', productName: 'Collections', group: 'transaction-banking', revenue: 8, costOfFunds: 1, operatingCost: 3, riskCost: 0.5, netIncome: 3.5, volume: 4000, yield: 0.2, raroc: 22.8, nim: 0.14, customerCount: 10, monthlyData: genMonthly(0.67, 0.125, 0.375, 0.063, 0.07) },
  { productId: 'escrow', productName: 'Escrow Services', group: 'transaction-banking', revenue: 5, costOfFunds: 0.6, operatingCost: 1.8, riskCost: 0.2, netIncome: 2.4, volume: 1000, yield: 0.5, raroc: 24.5, nim: 0.28, customerCount: 3, monthlyData: genMonthly(0.42, 0.12, 0.36, 0.04, 0.06) },
  // Investment Products
  { productId: 'mutual-funds', productName: 'Mutual Fund Distribution', group: 'investment-products', revenue: 24, costOfFunds: 2.2, operatingCost: 8, riskCost: 0.9, netIncome: 12.9, volume: 2000, yield: 1.2, raroc: 30.5, nim: 0.72, customerCount: 18, monthlyData: genMonthly(2.0, 0.09, 0.33, 0.037, 0.12) },
  { productId: 'bonds', productName: 'Bond Distribution', group: 'investment-products', revenue: 12, costOfFunds: 1.4, operatingCost: 3.7, riskCost: 0.7, netIncome: 6.2, volume: 1500, yield: 0.8, raroc: 26.8, nim: 0.46, customerCount: 8, monthlyData: genMonthly(1.0, 0.12, 0.31, 0.059, 0.10) },
  { productId: 'wealth-management', productName: 'Wealth Management', group: 'investment-products', revenue: 45, costOfFunds: 5.4, operatingCost: 15.3, riskCost: 2.2, netIncome: 22.1, volume: 3000, yield: 1.5, raroc: 28.5, nim: 0.85, customerCount: 10, monthlyData: genMonthly(3.75, 0.12, 0.34, 0.049, 0.11) },
  // Ancillary
  { productId: 'forex', productName: 'Foreign Exchange', group: 'ancillary-services', revenue: 14, costOfFunds: 1, operatingCost: 4.6, riskCost: 1.4, netIncome: 7, volume: 3500, yield: 0.4, raroc: 22.5, nim: 0.24, customerCount: 15, monthlyData: genMonthly(1.17, 0.07, 0.33, 0.10, 0.08) },
  { productId: 'insurance', productName: 'Bancassurance', group: 'ancillary-services', revenue: 22, costOfFunds: 1, operatingCost: 7.3, riskCost: 2.4, netIncome: 11.3, volume: 850, yield: 2.5, raroc: 25.8, nim: 1.52, customerCount: 12, monthlyData: genMonthly(1.83, 0.04, 0.33, 0.111, 0.09) },
  { productId: 'locker', productName: 'Safe Deposit Locker', group: 'ancillary-services', revenue: 1.5, costOfFunds: 0, operatingCost: 0.9, riskCost: 0, netIncome: 0.6, volume: 30, yield: 0, raroc: 35.0, nim: 0, customerCount: 30, monthlyData: genMonthly(0.13, 0, 0.60, 0, 0.03) },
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
