// ==========================================
// ValueMap Prism - 25 SME Customers
// Full monthly data (36 months Apr 2023 - Mar 2026)
// ==========================================

import type {
  Customer,
  CustomerProduct,
  MonthlyData,
  ProductCode,
  SeasonalArchetype,
  EcosystemData,
  PartnerBankAccount,
  AISAccessLogEntry,
} from '@/types';
import { SEASONAL_PATTERNS } from './seasonal';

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
// MONTHS_36 now has exactly 36 entries: "Apr 2023" .. "Mar 2026"

// Product metadata for generating holdings
const PRODUCT_META: Record<ProductCode, { name: string; baseRate: number; type: 'lending' | 'deposit' | 'trade' | 'treasury' }> = {
  TL:  { name: 'Term Loan',             baseRate: 10.5,  type: 'lending' },
  CC:  { name: 'Cash Credit',           baseRate: 11.25, type: 'lending' },
  OD:  { name: 'Overdraft',             baseRate: 12.0,  type: 'lending' },
  CA:  { name: 'Current Account',       baseRate: 0,     type: 'deposit' },
  SA:  { name: 'Savings Account',       baseRate: 3.5,   type: 'deposit' },
  TD:  { name: 'Term Deposit',          baseRate: 7.0,   type: 'deposit' },
  LC:  { name: 'Letter of Credit',      baseRate: 1.5,   type: 'trade' },
  BG:  { name: 'Bank Guarantee',        baseRate: 1.75,  type: 'trade' },
  FX:  { name: 'Foreign Exchange',      baseRate: 0.4,   type: 'treasury' },
  FTF: { name: 'Funded Trade Finance',  baseRate: 9.0,   type: 'lending' },
};

// --------------- Deterministic pseudo-random (seeded) ---------------

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// --------------- Monthly data generator ---------------

function generateMonthlyData(
  baseRevenueMonthly: number,  // ₹M per month
  archetype: SeasonalArchetype,
  seed: number,
  opts?: {
    annualGrowth?: number;     // e.g. 0.06 for 6%
    cofRatio?: number;         // cost-of-funds as fraction of revenue
    opCostRatio?: number;
    riskCostRatio?: number;
    feeIncomeShare?: number;   // fraction of revenue that is fee (rest is interest)
  },
): MonthlyData[] {
  const rand = seededRandom(seed);
  const pattern = SEASONAL_PATTERNS.find((p) => p.archetype === archetype);
  const indices = pattern ? pattern.monthlyIndices : Array(12).fill(1.0) as number[];

  const growth = opts?.annualGrowth ?? 0.06;
  const cofR = opts?.cofRatio ?? 0.42;
  const opR = opts?.opCostRatio ?? 0.20;
  const riskR = opts?.riskCostRatio ?? 0.12;
  const feePct = opts?.feeIncomeShare ?? 0.30;

  return MONTHS_36.map((month, i) => {
    const fiscalMonthIdx = i % 12;
    const yearIdx = Math.floor(i / 12); // 0, 1, 2
    const trendMultiplier = 1 + growth * yearIdx;
    const seasonalMultiplier = indices[fiscalMonthIdx];
    const noise = 1 + (rand() - 0.5) * 0.06; // +-3%

    const revenue = round2(baseRevenueMonthly * trendMultiplier * seasonalMultiplier * noise);
    const costOfFunds = round2(revenue * cofR * (1 + (rand() - 0.5) * 0.04));
    const operatingCost = round2(revenue * opR * (1 + (rand() - 0.5) * 0.04));
    const riskCost = round2(revenue * riskR * (1 + (rand() - 0.5) * 0.08));
    const netIncome = round2(revenue - costOfFunds - operatingCost - riskCost);
    const interestIncome = round2(revenue * (1 - feePct));
    const feeIncome = round2(revenue * feePct);

    // Derived ratios (using notional asset base = revenue * 10 annualised)
    const assetBase = revenue * 12;
    const nim = round2(((revenue - costOfFunds) / assetBase) * 100);
    const raroc = round2((netIncome / (assetBase * 0.3)) * 100); // 30% risk-weight proxy
    const roa = round2((netIncome / assetBase) * 100);
    const roe = round2((netIncome / (assetBase * 0.12)) * 100); // 12% equity proxy

    return {
      month, revenue, costOfFunds, operatingCost, riskCost, netIncome,
      nim, raroc, roa, roe, feeIncome, interestIncome,
    };
  });
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

// --------------- Product holdings generator ---------------

function generateHoldings(
  products: ProductCode[],
  totalRevenue: number,
  seed: number,
  overrides?: Partial<Record<ProductCode, Partial<CustomerProduct>>>,
): CustomerProduct[] {
  const rand = seededRandom(seed);
  const count = products.length;

  // Distribute revenue roughly across products
  const weights: number[] = products.map(() => 0.5 + rand());
  const totalW = weights.reduce((a, b) => a + b, 0);

  return products.map((pid, idx) => {
    const meta = PRODUCT_META[pid];
    const revShare = weights[idx] / totalW;
    const revenue = round2(totalRevenue * revShare);

    let volume: number;
    let rate = meta.baseRate + round2((rand() - 0.5) * 0.5);
    if (rate < 0) rate = 0;
    const spread = round2(rate - (meta.baseRate - 0.5));

    if (meta.type === 'lending') {
      volume = round2(revenue / (rate / 100) * 0.8 + rand() * 2);
    } else if (meta.type === 'deposit') {
      volume = round2(revenue * 8 + rand() * 5);
    } else if (meta.type === 'trade') {
      volume = round2(revenue * 4 + rand() * 3);
    } else {
      volume = round2(revenue * 6 + rand() * 4);
    }
    if (volume < 0.5) volume = round2(0.5 + rand() * 2);

    const costOfFunds = round2(revenue * (0.35 + rand() * 0.15));
    const netIncome = round2(revenue - costOfFunds);
    const commitmentAmount = round2(volume * (1 + rand() * 0.3));
    const actualAmount = volume;

    const holding: CustomerProduct = {
      productId: pid,
      productName: meta.name,
      volume,
      revenue,
      costOfFunds,
      netIncome,
      rate,
      spread,
      commitmentAmount,
      actualAmount,
    };

    // CC and OD get limit and peak utilisation
    if (pid === 'CC' || pid === 'OD') {
      holding.limitAmount = round2(commitmentAmount * (0.9 + rand() * 0.2));
      holding.peakUtilisation = round2(holding.limitAmount * (0.6 + rand() * 0.35));
    }

    // Apply overrides
    if (overrides && overrides[pid]) {
      Object.assign(holding, overrides[pid]);
    }

    return holding;
  });
}

// --------------- AIS access log generators ---------------

function generateGrantedAccessLog(startDate: string, months: number): AISAccessLogEntry[] {
  const log: AISAccessLogEntry[] = [];
  const start = new Date(startDate);
  for (let i = 0; i < months; i++) {
    const d = new Date(start);
    d.setMonth(d.getMonth() + i);
    log.push({
      timestamp: d.toISOString().split('T')[0],
      action: 'pull',
    });
  }
  return log;
}

function generateRevokedAccessLog(): AISAccessLogEntry[] {
  // 18 months of successful pulls, then denied
  const log: AISAccessLogEntry[] = [];
  const start = new Date('2023-04-15');
  for (let i = 0; i < 18; i++) {
    const d = new Date(start);
    d.setMonth(d.getMonth() + i);
    log.push({ timestamp: d.toISOString().split('T')[0], action: 'pull' });
  }
  // After revocation, 4 denied attempts
  for (let i = 18; i < 22; i++) {
    const d = new Date(start);
    d.setMonth(d.getMonth() + i);
    log.push({ timestamp: d.toISOString().split('T')[0], action: 'denied', reason: 'Consent revoked by customer' });
  }
  return log;
}

function generateExpiredAccessLog(): AISAccessLogEntry[] {
  const log: AISAccessLogEntry[] = [];
  const start = new Date('2023-04-10');
  for (let i = 0; i < 24; i++) {
    const d = new Date(start);
    d.setMonth(d.getMonth() + i);
    log.push({ timestamp: d.toISOString().split('T')[0], action: 'pull' });
  }
  // 2 denied after expiry
  for (let i = 24; i < 26; i++) {
    const d = new Date(start);
    d.setMonth(d.getMonth() + i);
    log.push({ timestamp: d.toISOString().split('T')[0], action: 'denied', reason: 'Consent expired' });
  }
  return log;
}

// --------------- Customer Definitions ---------------

// ========== HARVEST DEPOSITOR (5) ==========
const s001: Customer = {
  id: 's001',
  name: 'Ganesh Textiles Pvt Ltd',
  segment: 'sme',
  industry: 'Textiles',
  tier: 'gold',
  relationshipSince: 2016,
  archetype: 'harvest-depositor',
  riskBand: 'A',
  products: ['TL', 'CC', 'CA', 'SA'],
  totalRevenue: 52,
  totalCost: 33.8,
  netIncome: 18.2,
  raroc: 14.5,
  nim: 3.65,
  smaStatus: 'regular',
  churnProbability: 0.18,
  priceSensitivity: 'moderate',
  // DEMO NARRATIVE CLIENT: Big competitor deposits, low wallet share
  ecosystem: {
    partnerAccounts: [
      { id: 'pa-s001-1', partnerBank: 'HDFC Bank', accountType: 'casa', balance: 8.5, avgBalance: 7.8, lastSynced: '2026-03-01' },
      { id: 'pa-s001-2', partnerBank: 'HDFC Bank', accountType: 'td', balance: 3.5, avgBalance: 3.2, lastSynced: '2026-03-01' },
    ],
    internalBalance: 4.7,
    partnerBalance: 12.0,
    ecosystemBalance: 16.7,
    walletSharePct: 28,
    consolidationOpportunity: 8.5,
    consentStatus: 'granted',
    consentGrantedDate: '2023-06-15',
    consentExpiryDate: '2027-06-14',
    accessLog: generateGrantedAccessLog('2023-06-15', 33),
  },
  monthlyData: generateMonthlyData(52 / 12, 'harvest-depositor', 1001, {
    cofRatio: 0.40, opCostRatio: 0.18, riskCostRatio: 0.10, feeIncomeShare: 0.25,
  }),
  productHoldings: generateHoldings(['TL', 'CC', 'CA', 'SA'], 52, 2001),
};

const s002: Customer = {
  id: 's002',
  name: 'Patel Agro Industries',
  segment: 'sme',
  industry: 'Agri-Processing',
  tier: 'gold',
  relationshipSince: 2015,
  archetype: 'harvest-depositor',
  riskBand: 'A-',
  products: ['TL', 'CC', 'LC', 'FX'],
  totalRevenue: 68,
  totalCost: 44.2,
  netIncome: 23.8,
  raroc: 15.2,
  nim: 3.78,
  smaStatus: 'regular',
  churnProbability: 0.12,
  priceSensitivity: 'moderate',
  ecosystem: {
    partnerAccounts: [
      { id: 'pa-s002-1', partnerBank: 'ICICI Bank', accountType: 'casa', balance: 7.5, avgBalance: 6.8, lastSynced: '2026-02-28' },
    ],
    internalBalance: 14.2,
    partnerBalance: 7.5,
    ecosystemBalance: 21.7,
    walletSharePct: 65.4,
    consolidationOpportunity: 4.5,
    consentStatus: 'granted',
    consentGrantedDate: '2023-05-01',
    consentExpiryDate: '2027-04-30',
    accessLog: generateGrantedAccessLog('2023-05-01', 34),
  },
  monthlyData: generateMonthlyData(68 / 12, 'harvest-depositor', 1002, {
    cofRatio: 0.41, opCostRatio: 0.17, riskCostRatio: 0.11, feeIncomeShare: 0.35,
  }),
  productHoldings: generateHoldings(['TL', 'CC', 'LC', 'FX'], 68, 2002),
};

const s003: Customer = {
  id: 's003',
  name: 'Krishna Agri-Chem Ltd',
  segment: 'sme',
  industry: 'Agri-Chemicals',
  tier: 'silver',
  relationshipSince: 2018,
  archetype: 'harvest-depositor',
  riskBand: 'BBB+',
  products: ['TL', 'OD', 'CA'],
  totalRevenue: 38,
  totalCost: 25.8,
  netIncome: 12.2,
  raroc: 12.8,
  nim: 3.42,
  smaStatus: 'regular',
  churnProbability: 0.22,
  priceSensitivity: 'highly-sensitive',
  ecosystem: {
    partnerAccounts: [
      { id: 'pa-s003-1', partnerBank: 'Axis Bank', accountType: 'casa', balance: 4.0, avgBalance: 3.5, lastSynced: '2026-03-01' },
    ],
    internalBalance: 6.8,
    partnerBalance: 4.0,
    ecosystemBalance: 10.8,
    walletSharePct: 63.0,
    consolidationOpportunity: 2.8,
    consentStatus: 'granted',
    consentGrantedDate: '2023-08-01',
    consentExpiryDate: '2027-07-31',
    accessLog: generateGrantedAccessLog('2023-08-01', 31),
  },
  monthlyData: generateMonthlyData(38 / 12, 'harvest-depositor', 1003, {
    cofRatio: 0.43, opCostRatio: 0.21, riskCostRatio: 0.14, feeIncomeShare: 0.20,
  }),
  productHoldings: generateHoldings(['TL', 'OD', 'CA'], 38, 2003),
};

// s004: AIS consent revoked after 18 months (edge case S02)
const s004: Customer = {
  id: 's004',
  name: 'Lakshmi Foods Pvt Ltd',
  segment: 'sme',
  industry: 'Food Processing',
  tier: 'gold',
  relationshipSince: 2016,
  archetype: 'harvest-depositor',
  riskBand: 'A-',
  products: ['TL', 'CC', 'LC', 'CA', 'SA'],
  totalRevenue: 58,
  totalCost: 37.7,
  netIncome: 20.3,
  raroc: 14.8,
  nim: 3.60,
  smaStatus: 'regular',
  churnProbability: 0.15,
  priceSensitivity: 'moderate',
  ecosystem: {
    partnerAccounts: [
      { id: 'pa-s004-1', partnerBank: 'Federal Bank', accountType: 'casa', balance: 3.0, avgBalance: 2.6, lastSynced: '2024-09-15' },
    ],
    internalBalance: 11.5,
    partnerBalance: 3.0,
    ecosystemBalance: 14.5,
    walletSharePct: 79.3,
    consolidationOpportunity: 1.8,
    consentStatus: 'revoked',
    consentGrantedDate: '2023-04-01',
    consentRevokedDate: '2024-10-01',
    accessLog: generateRevokedAccessLog(),
  },
  monthlyData: generateMonthlyData(58 / 12, 'harvest-depositor', 1004, {
    cofRatio: 0.41, opCostRatio: 0.19, riskCostRatio: 0.11, feeIncomeShare: 0.28,
  }),
  productHoldings: generateHoldings(['TL', 'CC', 'LC', 'CA', 'SA'], 58, 2004),
};

const s005: Customer = {
  id: 's005',
  name: 'Bharat Seeds & Grains',
  segment: 'sme',
  industry: 'Agri-Processing',
  tier: 'silver',
  relationshipSince: 2019,
  archetype: 'harvest-depositor',
  riskBand: 'BBB',
  products: ['CC', 'OD', 'CA'],
  totalRevenue: 32,
  totalCost: 22.4,
  netIncome: 9.6,
  raroc: 11.5,
  nim: 3.22,
  smaStatus: 'regular',
  churnProbability: 0.28,
  priceSensitivity: 'highly-sensitive',
  monthlyData: generateMonthlyData(32 / 12, 'harvest-depositor', 1005, {
    cofRatio: 0.44, opCostRatio: 0.22, riskCostRatio: 0.15, feeIncomeShare: 0.18,
  }),
  productHoldings: generateHoldings(['CC', 'OD', 'CA'], 32, 2005),
};

// ========== Q4 CAPEX SPENDER (5) ==========
const s006: Customer = {
  id: 's006',
  name: 'Mehta Auto Parts',
  segment: 'sme',
  industry: 'Auto Components',
  tier: 'gold',
  relationshipSince: 2014,
  archetype: 'q4-capex-spender',
  riskBand: 'A',
  products: ['TL', 'CC', 'BG', 'CA'],
  totalRevenue: 78,
  totalCost: 50.7,
  netIncome: 27.3,
  raroc: 15.6,
  nim: 3.82,
  smaStatus: 'regular',
  churnProbability: 0.10,
  priceSensitivity: 'moderate',
  ecosystem: {
    partnerAccounts: [
      { id: 'pa-s006-1', partnerBank: 'Kotak Mahindra Bank', accountType: 'casa', balance: 6.1, avgBalance: 5.5, lastSynced: '2026-03-01' },
    ],
    internalBalance: 18.5,
    partnerBalance: 6.1,
    ecosystemBalance: 24.6,
    walletSharePct: 75.2,
    consolidationOpportunity: 3.8,
    consentStatus: 'granted',
    consentGrantedDate: '2023-04-15',
    consentExpiryDate: '2027-04-14',
    accessLog: generateGrantedAccessLog('2023-04-15', 35),
  },
  monthlyData: generateMonthlyData(78 / 12, 'q4-capex-spender', 1006, {
    cofRatio: 0.40, opCostRatio: 0.17, riskCostRatio: 0.10, feeIncomeShare: 0.30,
  }),
  productHoldings: generateHoldings(['TL', 'CC', 'BG', 'CA'], 78, 2006),
};

// s007: Highest volume, multiple products, TL prepayment (edge case S04)
const s007: Customer = {
  id: 's007',
  name: 'Rathi Steel Works',
  segment: 'sme',
  industry: 'Steel',
  tier: 'platinum',
  relationshipSince: 2012,
  archetype: 'q4-capex-spender',
  riskBand: 'A',
  products: ['TL', 'CC', 'OD', 'BG', 'LC', 'FTF'],
  totalRevenue: 95,
  totalCost: 61.8,
  netIncome: 33.2,
  raroc: 16.2,
  nim: 3.95,
  smaStatus: 'regular',
  churnProbability: 0.08,
  priceSensitivity: 'inelastic',
  ecosystem: {
    partnerAccounts: [
      { id: 'pa-s007-1', partnerBank: 'ICICI Bank', accountType: 'casa', balance: 8.0, avgBalance: 7.2, lastSynced: '2026-03-01' },
      { id: 'pa-s007-2', partnerBank: 'IndusInd Bank', accountType: 'od', balance: 5.0, avgBalance: 4.5, lastSynced: '2026-02-28' },
    ],
    internalBalance: 25.0,
    partnerBalance: 13.0,
    ecosystemBalance: 38.0,
    walletSharePct: 65.8,
    consolidationOpportunity: 8.2,
    consentStatus: 'granted',
    consentGrantedDate: '2023-04-01',
    consentExpiryDate: '2027-03-31',
    accessLog: generateGrantedAccessLog('2023-04-01', 36),
  },
  monthlyData: (() => {
    // Generate base data then apply TL prepayment drop in months 20-24
    const data = generateMonthlyData(95 / 12, 'q4-capex-spender', 1007, {
      cofRatio: 0.39, opCostRatio: 0.16, riskCostRatio: 0.09, feeIncomeShare: 0.32,
    });
    // Edge case S04: TL prepayment causes revenue dip in months 20-24
    for (let i = 20; i < 25 && i < data.length; i++) {
      data[i].revenue = round2(data[i].revenue * 0.85);
      data[i].interestIncome = round2(data[i].interestIncome * 0.82);
      data[i].netIncome = round2(data[i].revenue - data[i].costOfFunds - data[i].operatingCost - data[i].riskCost);
    }
    return data;
  })(),
  productHoldings: generateHoldings(['TL', 'CC', 'OD', 'BG', 'LC', 'FTF'], 95, 2007, {
    TL: { volume: 42, commitmentAmount: 50, actualAmount: 42 }, // prepayment: actual < commitment
  }),
};

const s008: Customer = {
  id: 's008',
  name: 'Sharma Engineering Ltd',
  segment: 'sme',
  industry: 'Engineering',
  tier: 'silver',
  relationshipSince: 2017,
  archetype: 'q4-capex-spender',
  riskBand: 'BBB+',
  products: ['TL', 'OD', 'CA'],
  totalRevenue: 42,
  totalCost: 28.6,
  netIncome: 13.4,
  raroc: 13.0,
  nim: 3.48,
  smaStatus: 'regular',
  churnProbability: 0.20,
  priceSensitivity: 'moderate',
  // Note: Edge case S01 - mapping confidence low for this client
  // (simulates a data-quality issue where product mapping is uncertain)
  monthlyData: generateMonthlyData(42 / 12, 'q4-capex-spender', 1008, {
    cofRatio: 0.43, opCostRatio: 0.21, riskCostRatio: 0.13, feeIncomeShare: 0.22,
  }),
  productHoldings: generateHoldings(['TL', 'OD', 'CA'], 42, 2008),
};
// Attach mapping confidence note via type augmentation workaround
(s008 as Customer & { _mappingConfidence?: string })._mappingConfidence = 'low';

const s009: Customer = {
  id: 's009',
  name: 'Sunrise Infrastructure',
  segment: 'sme',
  industry: 'Infrastructure',
  tier: 'gold',
  relationshipSince: 2015,
  archetype: 'q4-capex-spender',
  riskBand: 'BBB+',
  products: ['TL', 'CC', 'BG', 'CA', 'TD'],
  totalRevenue: 65,
  totalCost: 43.6,
  netIncome: 21.4,
  raroc: 13.8,
  nim: 3.52,
  smaStatus: 'sma-0',
  churnProbability: 0.25,
  priceSensitivity: 'moderate',
  ecosystem: {
    partnerAccounts: [
      { id: 'pa-s009-1', partnerBank: 'HDFC Bank', accountType: 'casa', balance: 9.0, avgBalance: 8.2, lastSynced: '2026-03-01' },
    ],
    internalBalance: 12.5,
    partnerBalance: 9.0,
    ecosystemBalance: 21.5,
    walletSharePct: 58.1,
    consolidationOpportunity: 6.2,
    consentStatus: 'granted',
    consentGrantedDate: '2023-07-01',
    consentExpiryDate: '2027-06-30',
    accessLog: generateGrantedAccessLog('2023-07-01', 32),
  },
  monthlyData: generateMonthlyData(65 / 12, 'q4-capex-spender', 1009, {
    cofRatio: 0.42, opCostRatio: 0.20, riskCostRatio: 0.13, feeIncomeShare: 0.26,
  }),
  productHoldings: generateHoldings(['TL', 'CC', 'BG', 'CA', 'TD'], 65, 2009),
};

const s010: Customer = {
  id: 's010',
  name: 'Vishwa Building Materials',
  segment: 'sme',
  industry: 'Building Materials',
  tier: 'silver',
  relationshipSince: 2019,
  archetype: 'q4-capex-spender',
  riskBand: 'BBB',
  products: ['TL', 'OD', 'CA'],
  totalRevenue: 28,
  totalCost: 19.9,
  netIncome: 8.1,
  raroc: 11.2,
  nim: 3.18,
  smaStatus: 'regular',
  churnProbability: 0.30,
  priceSensitivity: 'highly-sensitive',
  monthlyData: generateMonthlyData(28 / 12, 'q4-capex-spender', 1010, {
    cofRatio: 0.45, opCostRatio: 0.23, riskCostRatio: 0.15, feeIncomeShare: 0.18,
  }),
  productHoldings: generateHoldings(['TL', 'OD', 'CA'], 28, 2010),
};

// ========== TRADE CYCLE TRADER (5) ==========
// s011: LC spiky issuance (edge case S05)
const s011: Customer = {
  id: 's011',
  name: 'Mohan Spice Exports',
  segment: 'sme',
  industry: 'Spice Export',
  tier: 'gold',
  relationshipSince: 2016,
  archetype: 'trade-cycle-trader',
  riskBand: 'A-',
  products: ['TL', 'CC', 'LC', 'FX', 'FTF'],
  totalRevenue: 72,
  totalCost: 46.8,
  netIncome: 25.2,
  raroc: 15.0,
  nim: 3.72,
  smaStatus: 'regular',
  churnProbability: 0.14,
  priceSensitivity: 'moderate',
  ecosystem: {
    partnerAccounts: [
      { id: 'pa-s011-1', partnerBank: 'Axis Bank', accountType: 'casa', balance: 5.0, avgBalance: 4.5, lastSynced: '2026-03-01' },
    ],
    internalBalance: 15.2,
    partnerBalance: 5.0,
    ecosystemBalance: 20.2,
    walletSharePct: 75.2,
    consolidationOpportunity: 3.2,
    consentStatus: 'granted',
    consentGrantedDate: '2023-05-15',
    consentExpiryDate: '2027-05-14',
    accessLog: generateGrantedAccessLog('2023-05-15', 34),
  },
  monthlyData: (() => {
    // Edge case S05: LC spiky issuance - big spikes in Sep-Oct each year
    const data = generateMonthlyData(72 / 12, 'trade-cycle-trader', 1011, {
      cofRatio: 0.40, opCostRatio: 0.18, riskCostRatio: 0.11, feeIncomeShare: 0.38,
    });
    // Amplify fee income spikes in trade months (Sep, Oct = fiscal indices 5, 6)
    for (let i = 0; i < data.length; i++) {
      const fIdx = i % 12;
      if (fIdx === 5 || fIdx === 6) { // Sep, Oct
        data[i].feeIncome = round2(data[i].feeIncome * 1.6);
        data[i].revenue = round2(data[i].revenue * 1.15);
        data[i].netIncome = round2(data[i].revenue - data[i].costOfFunds - data[i].operatingCost - data[i].riskCost);
      }
    }
    return data;
  })(),
  productHoldings: generateHoldings(['TL', 'CC', 'LC', 'FX', 'FTF'], 72, 2011),
};

const s012: Customer = {
  id: 's012',
  name: 'Trivedi Electronics',
  segment: 'sme',
  industry: 'Electronics',
  tier: 'silver',
  relationshipSince: 2018,
  archetype: 'trade-cycle-trader',
  riskBand: 'BBB+',
  products: ['CC', 'OD', 'LC', 'CA'],
  totalRevenue: 35,
  totalCost: 24.5,
  netIncome: 10.5,
  raroc: 12.5,
  nim: 3.30,
  smaStatus: 'regular',
  churnProbability: 0.24,
  priceSensitivity: 'highly-sensitive',
  // Edge case S03: CC peakUtilisation > limitAmount in one month
  monthlyData: generateMonthlyData(35 / 12, 'trade-cycle-trader', 1012, {
    cofRatio: 0.44, opCostRatio: 0.22, riskCostRatio: 0.14, feeIncomeShare: 0.25,
  }),
  productHoldings: generateHoldings(['CC', 'OD', 'LC', 'CA'], 35, 2012, {
    CC: {
      limitAmount: 4.5,
      peakUtilisation: 5.2,  // Over-limit! edge case S03
    },
  }),
};

const s013: Customer = {
  id: 's013',
  name: 'Coastal Seafood Exports',
  segment: 'sme',
  industry: 'Seafood Export',
  tier: 'gold',
  relationshipSince: 2015,
  archetype: 'trade-cycle-trader',
  riskBand: 'A-',
  products: ['TL', 'LC', 'FX', 'FTF', 'CA'],
  totalRevenue: 61,
  totalCost: 40.3,
  netIncome: 20.7,
  raroc: 14.2,
  nim: 3.58,
  smaStatus: 'regular',
  churnProbability: 0.16,
  priceSensitivity: 'moderate',
  ecosystem: {
    partnerAccounts: [
      { id: 'pa-s013-1', partnerBank: 'Federal Bank', accountType: 'casa', balance: 4.0, avgBalance: 3.5, lastSynced: '2025-04-10' },
    ],
    internalBalance: 13.0,
    partnerBalance: 4.0,
    ecosystemBalance: 17.0,
    walletSharePct: 76.5,
    consolidationOpportunity: 2.5,
    consentStatus: 'expired',
    consentGrantedDate: '2023-04-10',
    consentExpiryDate: '2025-04-09',
    accessLog: generateExpiredAccessLog(),
  },
  monthlyData: generateMonthlyData(61 / 12, 'trade-cycle-trader', 1013, {
    cofRatio: 0.41, opCostRatio: 0.19, riskCostRatio: 0.12, feeIncomeShare: 0.36,
  }),
  productHoldings: generateHoldings(['TL', 'LC', 'FX', 'FTF', 'CA'], 61, 2013),
};

const s014: Customer = {
  id: 's014',
  name: 'Jain Gems & Jewellery',
  segment: 'sme',
  industry: 'Gems & Jewellery',
  tier: 'silver',
  relationshipSince: 2017,
  archetype: 'trade-cycle-trader',
  riskBand: 'BBB',
  products: ['CC', 'OD', 'LC', 'CA', 'TD'],
  totalRevenue: 44,
  totalCost: 30.4,
  netIncome: 13.6,
  raroc: 12.8,
  nim: 3.35,
  smaStatus: 'regular',
  churnProbability: 0.20,
  priceSensitivity: 'moderate',
  ecosystem: {
    partnerAccounts: [
      { id: 'pa-s014-1', partnerBank: 'HDFC Bank', accountType: 'td', balance: 3.5, avgBalance: 3.2, lastSynced: '2026-03-01' },
    ],
    internalBalance: 8.5,
    partnerBalance: 3.5,
    ecosystemBalance: 12.0,
    walletSharePct: 70.8,
    consolidationOpportunity: 2.2,
    consentStatus: 'granted',
    consentGrantedDate: '2023-09-01',
    consentExpiryDate: '2027-08-31',
    accessLog: generateGrantedAccessLog('2023-09-01', 30),
  },
  monthlyData: generateMonthlyData(44 / 12, 'trade-cycle-trader', 1014, {
    cofRatio: 0.43, opCostRatio: 0.21, riskCostRatio: 0.13, feeIncomeShare: 0.28,
  }),
  productHoldings: generateHoldings(['CC', 'OD', 'LC', 'CA', 'TD'], 44, 2014),
};

const s015: Customer = {
  id: 's015',
  name: 'Rao Trading House',
  segment: 'sme',
  industry: 'Trading',
  tier: 'gold',
  relationshipSince: 2014,
  archetype: 'trade-cycle-trader',
  riskBand: 'A',
  products: ['TL', 'CC', 'LC', 'FX', 'BG'],
  totalRevenue: 82,
  totalCost: 53.3,
  netIncome: 28.7,
  raroc: 15.5,
  nim: 3.88,
  smaStatus: 'regular',
  churnProbability: 0.09,
  priceSensitivity: 'inelastic',
  ecosystem: {
    partnerAccounts: [
      { id: 'pa-s015-1', partnerBank: 'ICICI Bank', accountType: 'casa', balance: 7.0, avgBalance: 6.2, lastSynced: '2026-03-01' },
      { id: 'pa-s015-2', partnerBank: 'Kotak Mahindra Bank', accountType: 'td', balance: 4.0, avgBalance: 3.8, lastSynced: '2026-02-28' },
    ],
    internalBalance: 20.0,
    partnerBalance: 11.0,
    ecosystemBalance: 31.0,
    walletSharePct: 64.5,
    consolidationOpportunity: 7.0,
    consentStatus: 'granted',
    consentGrantedDate: '2023-04-01',
    consentExpiryDate: '2027-03-31',
    accessLog: generateGrantedAccessLog('2023-04-01', 36),
  },
  monthlyData: generateMonthlyData(82 / 12, 'trade-cycle-trader', 1015, {
    cofRatio: 0.39, opCostRatio: 0.17, riskCostRatio: 0.10, feeIncomeShare: 0.35,
  }),
  productHoldings: generateHoldings(['TL', 'CC', 'LC', 'FX', 'BG'], 82, 2015),
};

// ========== FESTIVAL RETAILER (5) ==========
const s016: Customer = {
  id: 's016',
  name: 'Verma Fashion Retail',
  segment: 'sme',
  industry: 'Fashion Retail',
  tier: 'silver',
  relationshipSince: 2018,
  archetype: 'festival-retailer',
  riskBand: 'BBB+',
  products: ['CC', 'OD', 'CA', 'SA'],
  totalRevenue: 36,
  totalCost: 25.2,
  netIncome: 10.8,
  raroc: 12.6,
  nim: 3.28,
  smaStatus: 'regular',
  churnProbability: 0.22,
  priceSensitivity: 'moderate',
  ecosystem: {
    partnerAccounts: [
      { id: 'pa-s016-1', partnerBank: 'HDFC Bank', accountType: 'casa', balance: 4.0, avgBalance: 3.5, lastSynced: '2026-03-01' },
    ],
    internalBalance: 6.5,
    partnerBalance: 4.0,
    ecosystemBalance: 10.5,
    walletSharePct: 61.9,
    consolidationOpportunity: 2.8,
    consentStatus: 'granted',
    consentGrantedDate: '2023-10-01',
    consentExpiryDate: '2027-09-30',
    accessLog: generateGrantedAccessLog('2023-10-01', 29),
  },
  monthlyData: generateMonthlyData(36 / 12, 'festival-retailer', 1016, {
    cofRatio: 0.43, opCostRatio: 0.22, riskCostRatio: 0.13, feeIncomeShare: 0.22,
  }),
  productHoldings: generateHoldings(['CC', 'OD', 'CA', 'SA'], 36, 2016),
};

const s017: Customer = {
  id: 's017',
  name: 'Singh FMCG Distributors',
  segment: 'sme',
  industry: 'FMCG Distribution',
  tier: 'gold',
  relationshipSince: 2016,
  archetype: 'festival-retailer',
  riskBand: 'A-',
  products: ['TL', 'CC', 'CA', 'SA'],
  totalRevenue: 55,
  totalCost: 36.3,
  netIncome: 18.7,
  raroc: 14.2,
  nim: 3.58,
  smaStatus: 'regular',
  churnProbability: 0.13,
  priceSensitivity: 'moderate',
  ecosystem: {
    partnerAccounts: [
      { id: 'pa-s017-1', partnerBank: 'Axis Bank', accountType: 'casa', balance: 5.5, avgBalance: 4.8, lastSynced: '2026-03-01' },
    ],
    internalBalance: 12.0,
    partnerBalance: 5.5,
    ecosystemBalance: 17.5,
    walletSharePct: 68.6,
    consolidationOpportunity: 3.5,
    consentStatus: 'granted',
    consentGrantedDate: '2023-06-01',
    consentExpiryDate: '2027-05-31',
    accessLog: generateGrantedAccessLog('2023-06-01', 33),
  },
  monthlyData: generateMonthlyData(55 / 12, 'festival-retailer', 1017, {
    cofRatio: 0.41, opCostRatio: 0.19, riskCostRatio: 0.11, feeIncomeShare: 0.26,
  }),
  productHoldings: generateHoldings(['TL', 'CC', 'CA', 'SA'], 55, 2017),
};

// s018: Payments client - high volume, low margin
const s018: Customer = {
  id: 's018',
  name: 'Agarwal Food & Beverage',
  segment: 'sme',
  industry: 'Food & Beverage',
  tier: 'silver',
  relationshipSince: 2019,
  archetype: 'festival-retailer',
  riskBand: 'BBB',
  products: ['CC', 'OD', 'CA'],
  totalRevenue: 29,
  totalCost: 21.5,
  netIncome: 7.5,
  raroc: 10.8,
  nim: 2.95,
  smaStatus: 'regular',
  churnProbability: 0.26,
  priceSensitivity: 'highly-sensitive',
  // NOTE: This is the PAYMENTS CLIENT - high transaction volume, low margin.
  // Transaction count is 4x the average SME client, but fee per transaction is minimal.
  monthlyData: generateMonthlyData(29 / 12, 'festival-retailer', 1018, {
    cofRatio: 0.46, opCostRatio: 0.24, riskCostRatio: 0.14, feeIncomeShare: 0.15,
  }),
  productHoldings: generateHoldings(['CC', 'OD', 'CA'], 29, 2018),
};

const s019: Customer = {
  id: 's019',
  name: 'Nair Retail Chain',
  segment: 'sme',
  industry: 'Retail',
  tier: 'gold',
  relationshipSince: 2015,
  archetype: 'festival-retailer',
  riskBand: 'A',
  products: ['TL', 'CC', 'OD', 'CA', 'SA', 'TD'],
  totalRevenue: 70,
  totalCost: 45.5,
  netIncome: 24.5,
  raroc: 14.8,
  nim: 3.68,
  smaStatus: 'regular',
  churnProbability: 0.11,
  priceSensitivity: 'moderate',
  ecosystem: {
    partnerAccounts: [
      { id: 'pa-s019-1', partnerBank: 'Kotak Mahindra Bank', accountType: 'casa', balance: 6.0, avgBalance: 5.4, lastSynced: '2026-03-01' },
      { id: 'pa-s019-2', partnerBank: 'IndusInd Bank', accountType: 'td', balance: 3.0, avgBalance: 2.8, lastSynced: '2026-02-28' },
    ],
    internalBalance: 16.0,
    partnerBalance: 9.0,
    ecosystemBalance: 25.0,
    walletSharePct: 64.0,
    consolidationOpportunity: 5.8,
    consentStatus: 'granted',
    consentGrantedDate: '2023-04-20',
    consentExpiryDate: '2027-04-19',
    accessLog: generateGrantedAccessLog('2023-04-20', 35),
  },
  monthlyData: generateMonthlyData(70 / 12, 'festival-retailer', 1019, {
    cofRatio: 0.40, opCostRatio: 0.18, riskCostRatio: 0.10, feeIncomeShare: 0.28,
  }),
  productHoldings: generateHoldings(['TL', 'CC', 'OD', 'CA', 'SA', 'TD'], 70, 2019),
};

const s020: Customer = {
  id: 's020',
  name: 'Choudhary FMCG Ltd',
  segment: 'sme',
  industry: 'FMCG',
  tier: 'silver',
  relationshipSince: 2018,
  archetype: 'festival-retailer',
  riskBand: 'BBB+',
  products: ['CC', 'CA', 'SA'],
  totalRevenue: 33,
  totalCost: 23.4,
  netIncome: 9.6,
  raroc: 12.2,
  nim: 3.25,
  smaStatus: 'regular',
  churnProbability: 0.19,
  priceSensitivity: 'moderate',
  monthlyData: generateMonthlyData(33 / 12, 'festival-retailer', 1020, {
    cofRatio: 0.44, opCostRatio: 0.22, riskCostRatio: 0.13, feeIncomeShare: 0.20,
  }),
  productHoldings: generateHoldings(['CC', 'CA', 'SA'], 33, 2020),
};

// ========== STEADY-STATE OPERATOR (5) ==========
const s021: Customer = {
  id: 's021',
  name: 'Gupta Pharma Ltd',
  segment: 'sme',
  industry: 'Pharmaceuticals',
  tier: 'gold',
  relationshipSince: 2017,
  archetype: 'steady-state-operator',
  riskBand: 'A',
  products: ['TL', 'OD', 'CA', 'SA', 'TD'],
  totalRevenue: 45,
  totalCost: 29.3,
  netIncome: 15.7,
  raroc: 14.5,
  nim: 3.62,
  smaStatus: 'regular',
  churnProbability: 0.10,
  priceSensitivity: 'inelastic',
  ecosystem: {
    partnerAccounts: [
      { id: 'pa-s021-1', partnerBank: 'HDFC Bank', accountType: 'casa', balance: 3.8, avgBalance: 3.4, lastSynced: '2026-03-01' },
    ],
    internalBalance: 10.5,
    partnerBalance: 3.8,
    ecosystemBalance: 14.3,
    walletSharePct: 73.4,
    consolidationOpportunity: 2.4,
    consentStatus: 'granted',
    consentGrantedDate: '2023-07-15',
    consentExpiryDate: '2027-07-14',
    accessLog: generateGrantedAccessLog('2023-07-15', 32),
  },
  monthlyData: generateMonthlyData(45 / 12, 'steady-state-operator', 1021, {
    cofRatio: 0.40, opCostRatio: 0.18, riskCostRatio: 0.10, feeIncomeShare: 0.25,
  }),
  productHoldings: generateHoldings(['TL', 'OD', 'CA', 'SA', 'TD'], 45, 2021),
};

const s022: Customer = {
  id: 's022',
  name: 'TechVista IT Services',
  segment: 'sme',
  industry: 'IT Services',
  tier: 'platinum',
  relationshipSince: 2013,
  archetype: 'steady-state-operator',
  riskBand: 'A',
  products: ['TL', 'CC', 'CA', 'SA', 'TD', 'FX'],
  totalRevenue: 88,
  totalCost: 57.2,
  netIncome: 30.8,
  raroc: 16.0,
  nim: 3.92,
  smaStatus: 'regular',
  churnProbability: 0.07,
  priceSensitivity: 'inelastic',
  ecosystem: {
    partnerAccounts: [
      { id: 'pa-s022-1', partnerBank: 'ICICI Bank', accountType: 'casa', balance: 6.0, avgBalance: 5.5, lastSynced: '2026-03-01' },
      { id: 'pa-s022-2', partnerBank: 'HDFC Bank', accountType: 'td', balance: 4.0, avgBalance: 3.8, lastSynced: '2026-02-28' },
    ],
    internalBalance: 22.0,
    partnerBalance: 10.0,
    ecosystemBalance: 32.0,
    walletSharePct: 68.8,
    consolidationOpportunity: 6.5,
    consentStatus: 'granted',
    consentGrantedDate: '2023-04-01',
    consentExpiryDate: '2027-03-31',
    accessLog: generateGrantedAccessLog('2023-04-01', 36),
  },
  monthlyData: generateMonthlyData(88 / 12, 'steady-state-operator', 1022, {
    cofRatio: 0.39, opCostRatio: 0.16, riskCostRatio: 0.09, feeIncomeShare: 0.30,
  }),
  productHoldings: generateHoldings(['TL', 'CC', 'CA', 'SA', 'TD', 'FX'], 88, 2022),
};

const s023: Customer = {
  id: 's023',
  name: 'Pinnacle Consulting',
  segment: 'sme',
  industry: 'Consulting',
  tier: 'silver',
  relationshipSince: 2018,
  archetype: 'steady-state-operator',
  riskBand: 'A-',
  products: ['OD', 'CA', 'SA'],
  totalRevenue: 25,
  totalCost: 17.3,
  netIncome: 7.7,
  raroc: 13.2,
  nim: 3.40,
  smaStatus: 'regular',
  churnProbability: 0.15,
  priceSensitivity: 'moderate',
  monthlyData: generateMonthlyData(25 / 12, 'steady-state-operator', 1023, {
    cofRatio: 0.42, opCostRatio: 0.20, riskCostRatio: 0.12, feeIncomeShare: 0.22,
  }),
  productHoldings: generateHoldings(['OD', 'CA', 'SA'], 25, 2023),
};

const s024: Customer = {
  id: 's024',
  name: 'InfraNet Solutions',
  segment: 'sme',
  industry: 'IT Infrastructure',
  tier: 'gold',
  relationshipSince: 2016,
  archetype: 'steady-state-operator',
  riskBand: 'A-',
  products: ['TL', 'CC', 'CA', 'TD'],
  totalRevenue: 48,
  totalCost: 31.7,
  netIncome: 16.3,
  raroc: 14.0,
  nim: 3.55,
  smaStatus: 'regular',
  churnProbability: 0.12,
  priceSensitivity: 'moderate',
  ecosystem: {
    partnerAccounts: [
      { id: 'pa-s024-1', partnerBank: 'Kotak Mahindra Bank', accountType: 'casa', balance: 3.5, avgBalance: 3.0, lastSynced: '2026-02-15' },
    ],
    internalBalance: 10.0,
    partnerBalance: 3.5,
    ecosystemBalance: 13.5,
    walletSharePct: 74.1,
    consolidationOpportunity: 2.2,
    consentStatus: 'pending',
    consentGrantedDate: undefined,
  },
  monthlyData: generateMonthlyData(48 / 12, 'steady-state-operator', 1024, {
    cofRatio: 0.41, opCostRatio: 0.19, riskCostRatio: 0.11, feeIncomeShare: 0.26,
  }),
  productHoldings: generateHoldings(['TL', 'CC', 'CA', 'TD'], 48, 2024),
};

const s025: Customer = {
  id: 's025',
  name: 'Saraswati Healthcare',
  segment: 'sme',
  industry: 'Healthcare',
  tier: 'gold',
  relationshipSince: 2015,
  archetype: 'steady-state-operator',
  riskBand: 'A',
  products: ['TL', 'OD', 'CA', 'SA', 'TD'],
  totalRevenue: 56,
  totalCost: 36.4,
  netIncome: 19.6,
  raroc: 14.8,
  nim: 3.70,
  smaStatus: 'regular',
  churnProbability: 0.09,
  priceSensitivity: 'inelastic',
  ecosystem: {
    partnerAccounts: [
      { id: 'pa-s025-1', partnerBank: 'Axis Bank', accountType: 'casa', balance: 5.0, avgBalance: 4.5, lastSynced: '2026-03-01' },
      { id: 'pa-s025-2', partnerBank: 'Federal Bank', accountType: 'td', balance: 2.5, avgBalance: 2.3, lastSynced: '2026-02-28' },
    ],
    internalBalance: 14.0,
    partnerBalance: 7.5,
    ecosystemBalance: 21.5,
    walletSharePct: 65.1,
    consolidationOpportunity: 4.8,
    consentStatus: 'granted',
    consentGrantedDate: '2023-05-01',
    consentExpiryDate: '2027-04-30',
    accessLog: generateGrantedAccessLog('2023-05-01', 34),
  },
  monthlyData: generateMonthlyData(56 / 12, 'steady-state-operator', 1025, {
    cofRatio: 0.40, opCostRatio: 0.18, riskCostRatio: 0.10, feeIncomeShare: 0.27,
  }),
  productHoldings: generateHoldings(['TL', 'OD', 'CA', 'SA', 'TD'], 56, 2025),
};

// --------------- Exports ---------------

export const CUSTOMERS: Customer[] = [
  s001, s002, s003, s004, s005,
  s006, s007, s008, s009, s010,
  s011, s012, s013, s014, s015,
  s016, s017, s018, s019, s020,
  s021, s022, s023, s024, s025,
];

export function getCustomer(id: string): Customer | undefined {
  return CUSTOMERS.find((c) => c.id === id);
}

export function getCustomersByArchetype(archetype: SeasonalArchetype): Customer[] {
  return CUSTOMERS.filter((c) => c.archetype === archetype);
}

export function getAISEnabledCustomers(): Customer[] {
  return CUSTOMERS.filter(
    (c) => c.ecosystem && ['granted', 'revoked', 'expired'].includes(c.ecosystem.consentStatus),
  );
}

export function getTopCustomersByProfitability(count: number): Customer[] {
  return [...CUSTOMERS].sort((a, b) => b.netIncome - a.netIncome).slice(0, count);
}

export function getCustomersByTier(tier: Customer['tier']): Customer[] {
  return CUSTOMERS.filter((c) => c.tier === tier);
}
