import { Product, ProductGroup, ProductGroupType } from '@/types';

export const PRODUCT_GROUPS: ProductGroup[] = [
  {
    id: 'assets',
    name: 'Assets',
    category: 'interest',
    products: ['wcl', 'term-loan', 'overdraft', 'mortgage', 'personal-loan', 'auto-loan'],
  },
  {
    id: 'liabilities',
    name: 'Liabilities',
    category: 'interest',
    products: ['casa', 'fixed-deposit', 'recurring-deposit', 'savings-premium'],
  },
  {
    id: 'trade-finance',
    name: 'Trade Finance',
    category: 'fee-commission',
    products: ['letter-of-credit', 'bank-guarantee', 'bills-discounting', 'export-finance'],
  },
  {
    id: 'transaction-banking',
    name: 'Transaction Banking',
    category: 'fee-commission',
    products: ['cash-management', 'payments', 'collections', 'escrow'],
  },
  {
    id: 'investment-products',
    name: 'Investment Products',
    category: 'investment',
    products: ['mutual-funds', 'bonds', 'wealth-management'],
  },
  {
    id: 'ancillary-services',
    name: 'Ancillary Services',
    category: 'ancillary',
    products: ['forex', 'insurance', 'locker'],
  },
];

export const PRODUCTS: Product[] = [
  // Assets
  { id: 'wcl', name: 'Working Capital Loan', group: 'assets', category: 'interest', segments: ['corporate', 'sme'], averageRate: 9.25, benchmarkRate: 9.0, totalVolume: 4500, utilizationRate: 78 },
  { id: 'term-loan', name: 'Term Loan', group: 'assets', category: 'interest', segments: ['corporate', 'sme'], averageRate: 10.5, benchmarkRate: 10.0, totalVolume: 6200, utilizationRate: 92 },
  { id: 'overdraft', name: 'Overdraft Facility', group: 'assets', category: 'interest', segments: ['corporate', 'sme', 'retail'], averageRate: 12.0, benchmarkRate: 11.5, totalVolume: 1800, utilizationRate: 65 },
  { id: 'mortgage', name: 'Mortgage / Home Loan', group: 'assets', category: 'interest', segments: ['retail'], averageRate: 8.5, benchmarkRate: 8.25, totalVolume: 8500, utilizationRate: 95 },
  { id: 'personal-loan', name: 'Personal Loan', group: 'assets', category: 'interest', segments: ['retail'], averageRate: 14.0, benchmarkRate: 13.5, totalVolume: 2200, utilizationRate: 88 },
  { id: 'auto-loan', name: 'Auto Loan', group: 'assets', category: 'interest', segments: ['retail'], averageRate: 9.75, benchmarkRate: 9.5, totalVolume: 1500, utilizationRate: 90 },
  // Liabilities
  { id: 'casa', name: 'CASA (Current & Savings)', group: 'liabilities', category: 'interest', segments: ['corporate', 'sme', 'retail'], averageRate: 3.5, benchmarkRate: 3.5, totalVolume: 12000, utilizationRate: 100 },
  { id: 'fixed-deposit', name: 'Fixed Deposit', group: 'liabilities', category: 'interest', segments: ['corporate', 'sme', 'retail'], averageRate: 7.0, benchmarkRate: 6.75, totalVolume: 9500, utilizationRate: 100 },
  { id: 'recurring-deposit', name: 'Recurring Deposit', group: 'liabilities', category: 'interest', segments: ['retail', 'sme'], averageRate: 6.5, benchmarkRate: 6.25, totalVolume: 1200, utilizationRate: 100 },
  { id: 'savings-premium', name: 'Premium Savings Account', group: 'liabilities', category: 'interest', segments: ['retail'], averageRate: 5.0, benchmarkRate: 4.75, totalVolume: 3200, utilizationRate: 100 },
  // Trade Finance
  { id: 'letter-of-credit', name: 'Letter of Credit', group: 'trade-finance', category: 'fee-commission', segments: ['corporate', 'sme'], averageRate: 1.5, benchmarkRate: 1.25, totalVolume: 3800, utilizationRate: 72 },
  { id: 'bank-guarantee', name: 'Bank Guarantee', group: 'trade-finance', category: 'fee-commission', segments: ['corporate', 'sme'], averageRate: 1.75, benchmarkRate: 1.5, totalVolume: 2600, utilizationRate: 68 },
  { id: 'bills-discounting', name: 'Bills Discounting', group: 'trade-finance', category: 'fee-commission', segments: ['corporate', 'sme'], averageRate: 8.5, benchmarkRate: 8.0, totalVolume: 1400, utilizationRate: 80 },
  { id: 'export-finance', name: 'Export Finance', group: 'trade-finance', category: 'fee-commission', segments: ['corporate'], averageRate: 7.0, benchmarkRate: 6.5, totalVolume: 2100, utilizationRate: 75 },
  // Transaction Banking
  { id: 'cash-management', name: 'Cash Management', group: 'transaction-banking', category: 'fee-commission', segments: ['corporate', 'sme'], averageRate: 0.3, benchmarkRate: 0.25, totalVolume: 15000, utilizationRate: 85 },
  { id: 'payments', name: 'Payments & Transfers', group: 'transaction-banking', category: 'fee-commission', segments: ['corporate', 'sme', 'retail'], averageRate: 0.15, benchmarkRate: 0.12, totalVolume: 25000, utilizationRate: 90 },
  { id: 'collections', name: 'Collections', group: 'transaction-banking', category: 'fee-commission', segments: ['corporate', 'sme'], averageRate: 0.2, benchmarkRate: 0.18, totalVolume: 8000, utilizationRate: 82 },
  { id: 'escrow', name: 'Escrow Services', group: 'transaction-banking', category: 'fee-commission', segments: ['corporate'], averageRate: 0.5, benchmarkRate: 0.45, totalVolume: 2500, utilizationRate: 60 },
  // Investment Products
  { id: 'mutual-funds', name: 'Mutual Fund Distribution', group: 'investment-products', category: 'investment', segments: ['retail', 'corporate'], averageRate: 1.2, benchmarkRate: 1.0, totalVolume: 4500, utilizationRate: 70 },
  { id: 'bonds', name: 'Bond Distribution', group: 'investment-products', category: 'investment', segments: ['corporate', 'retail'], averageRate: 0.8, benchmarkRate: 0.7, totalVolume: 3200, utilizationRate: 65 },
  { id: 'wealth-management', name: 'Wealth Management', group: 'investment-products', category: 'investment', segments: ['retail', 'corporate'], averageRate: 1.5, benchmarkRate: 1.25, totalVolume: 6800, utilizationRate: 55 },
  // Ancillary
  { id: 'forex', name: 'Foreign Exchange', group: 'ancillary-services', category: 'ancillary', segments: ['corporate', 'sme', 'retail'], averageRate: 0.4, benchmarkRate: 0.35, totalVolume: 7500, utilizationRate: 78 },
  { id: 'insurance', name: 'Bancassurance', group: 'ancillary-services', category: 'ancillary', segments: ['retail', 'sme'], averageRate: 2.5, benchmarkRate: 2.0, totalVolume: 1800, utilizationRate: 45 },
  { id: 'locker', name: 'Safe Deposit Locker', group: 'ancillary-services', category: 'ancillary', segments: ['retail'], averageRate: 0, benchmarkRate: 0, totalVolume: 50, utilizationRate: 92 },
];

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getProductsByGroup(group: ProductGroupType): Product[] {
  return PRODUCTS.filter((p) => p.group === group);
}

export function getProductGroup(id: ProductGroupType): ProductGroup | undefined {
  return PRODUCT_GROUPS.find((g) => g.id === id);
}
