// ==========================================
// ValueMap Prism - Product & Product Group Data
// 10 products per POC scope hierarchy
// ==========================================

import type { Product, ProductGroup, ProductGroupType, ProductCode } from '@/types';

// --------------- Product Groups ---------------

export const PRODUCT_GROUPS: ProductGroup[] = [
  { id: 'assets',              name: 'Assets',              products: ['TL', 'CC', 'OD'] },
  { id: 'liabilities',         name: 'Liabilities',         products: ['CA', 'SA', 'TD'] },
  { id: 'trade-finance',       name: 'Trade Finance',       products: ['LC', 'BG', 'FTF'] },
  { id: 'transaction-banking', name: 'Transaction Banking', products: ['FX'] },
];

// --------------- Products ---------------

export const PRODUCTS: Product[] = [
  // --- Entitled (Assets) ---
  {
    id: 'TL',
    name: 'Term Loan',
    group: 'assets',
    type: 'lending',
    entitlement: 'entitled',
    averageRate: 10.5,
    benchmarkRate: 10.0,
    totalVolume: 180,      // ₹Cr
    utilizationRate: 92,
  },
  {
    id: 'CC',
    name: 'Cash Credit',
    group: 'assets',
    type: 'lending',
    entitlement: 'entitled',
    averageRate: 11.25,
    benchmarkRate: 10.75,
    totalVolume: 95,
    utilizationRate: 72,
  },
  {
    id: 'OD',
    name: 'Overdraft',
    group: 'assets',
    type: 'lending',
    entitlement: 'entitled',
    averageRate: 12.0,
    benchmarkRate: 11.5,
    totalVolume: 65,
    utilizationRate: 58,
  },

  // --- Context ---
  {
    id: 'CA',
    name: 'Current Account',
    group: 'liabilities',
    type: 'deposit',
    entitlement: 'context',
    averageRate: 0,
    benchmarkRate: 0,
    totalVolume: 120,
    utilizationRate: 100,
  },
  {
    id: 'SA',
    name: 'Savings Account',
    group: 'liabilities',
    type: 'deposit',
    entitlement: 'context',
    averageRate: 3.5,
    benchmarkRate: 3.5,
    totalVolume: 85,
    utilizationRate: 100,
  },
  {
    id: 'TD',
    name: 'Term Deposit',
    group: 'liabilities',
    type: 'deposit',
    entitlement: 'context',
    averageRate: 7.0,
    benchmarkRate: 6.75,
    totalVolume: 145,
    utilizationRate: 100,
  },
  {
    id: 'LC',
    name: 'Letter of Credit',
    group: 'trade-finance',
    type: 'trade',
    entitlement: 'context',
    averageRate: 1.5,
    benchmarkRate: 1.25,
    totalVolume: 62,
    utilizationRate: 72,
  },
  {
    id: 'BG',
    name: 'Bank Guarantee',
    group: 'trade-finance',
    type: 'trade',
    entitlement: 'context',
    averageRate: 1.75,
    benchmarkRate: 1.5,
    totalVolume: 48,
    utilizationRate: 68,
  },
  {
    id: 'FX',
    name: 'Foreign Exchange',
    group: 'transaction-banking',
    type: 'treasury',
    entitlement: 'context',
    averageRate: 0.4,
    benchmarkRate: 0.35,
    totalVolume: 95,
    utilizationRate: 78,
  },
  {
    id: 'FTF',
    name: 'Funded Trade Finance',
    group: 'trade-finance',
    type: 'lending',
    entitlement: 'context',
    averageRate: 9.0,
    benchmarkRate: 8.5,
    totalVolume: 35,
    utilizationRate: 65,
  },
];

// --------------- Helpers ---------------

export function getProduct(id: ProductCode): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getProductsByGroup(group: ProductGroupType): Product[] {
  return PRODUCTS.filter((p) => p.group === group);
}

export function getEntitledProducts(): Product[] {
  return PRODUCTS.filter((p) => p.entitlement === 'entitled');
}

export function getContextProducts(): Product[] {
  return PRODUCTS.filter((p) => p.entitlement === 'context');
}

export function getProductGroup(id: ProductGroupType): ProductGroup | undefined {
  return PRODUCT_GROUPS.find((g) => g.id === id);
}
