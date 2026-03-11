import { Customer, PartnerBankAccount, EcosystemData } from '@/types';

export const CUSTOMERS: Customer[] = [
  // SME - Gold (5)
  {
    id: 's001', name: 'Sharma Textiles Pvt Ltd', segment: 'sme', industry: 'Textiles', tier: 'gold',
    relationshipSince: 2016, products: ['term-loan', 'casa', 'overdraft', 'cash-management'],
    totalRevenue: 52, totalCost: 33, netIncome: 19, raroc: 14.2,
    ecosystem: {
      partnerAccounts: [
        { id: 'pa001', partnerBank: 'HDFC Bank', accountType: 'casa', balance: 5.2, avgBalance: 4.8, lastSynced: '2025-03-01' },
        { id: 'pa002', partnerBank: 'Kotak Mahindra Bank', accountType: 'cc', balance: 2.1, avgBalance: 1.8, lastSynced: '2025-03-01' },
      ],
      internalBalance: 12,
      partnerBalance: 11,
      ecosystemBalance: 23,
      walletSharePct: 52.2,
      consolidationOpportunity: 5,
      consentStatus: 'granted',
    },
  },
  {
    id: 's002', name: 'Patel Agro Industries', segment: 'sme', industry: 'Agri-Processing', tier: 'gold',
    relationshipSince: 2015, products: ['wcl', 'term-loan', 'letter-of-credit', 'forex'],
    totalRevenue: 68, totalCost: 42, netIncome: 26, raroc: 15.8,
    ecosystem: {
      partnerAccounts: [
        { id: 'pa003', partnerBank: 'ICICI Bank', accountType: 'casa', balance: 7.5, avgBalance: 6.8, lastSynced: '2025-02-28' },
        { id: 'pa004', partnerBank: 'Axis Bank', accountType: 'td', balance: 4.0, avgBalance: 3.8, lastSynced: '2025-02-28' },
        { id: 'pa005', partnerBank: 'Federal Bank', accountType: 'casa', balance: 1.8, avgBalance: 1.5, lastSynced: '2025-02-25' },
      ],
      internalBalance: 18,
      partnerBalance: 13.3,
      ecosystemBalance: 31.3,
      walletSharePct: 57.5,
      consolidationOpportunity: 7,
      consentStatus: 'granted',
    },
  },
  {
    id: 's003', name: 'Gupta Pharma Ltd', segment: 'sme', industry: 'Pharma', tier: 'gold',
    relationshipSince: 2017, products: ['term-loan', 'overdraft', 'casa', 'payments'],
    totalRevenue: 45, totalCost: 28, netIncome: 17, raroc: 16.5,
    ecosystem: {
      partnerAccounts: [
        { id: 'pa006', partnerBank: 'HDFC Bank', accountType: 'casa', balance: 3.8, avgBalance: 3.2, lastSynced: '2025-03-02' },
      ],
      internalBalance: 14,
      partnerBalance: 3.8,
      ecosystemBalance: 17.8,
      walletSharePct: 78.7,
      consolidationOpportunity: 2,
      consentStatus: 'granted',
    },
  },
  {
    id: 's004', name: 'Mehta Auto Parts', segment: 'sme', industry: 'Auto Parts', tier: 'gold',
    relationshipSince: 2014, products: ['wcl', 'term-loan', 'bank-guarantee', 'cash-management'],
    totalRevenue: 78, totalCost: 50, netIncome: 28, raroc: 13.9,
    ecosystem: {
      partnerAccounts: [
        { id: 'pa007', partnerBank: 'Kotak Mahindra Bank', accountType: 'casa', balance: 6.1, avgBalance: 5.5, lastSynced: '2025-03-01' },
        { id: 'pa008', partnerBank: 'IndusInd Bank', accountType: 'cc', balance: 2.8, avgBalance: 2.3, lastSynced: '2025-02-27' },
      ],
      internalBalance: 22,
      partnerBalance: 8.9,
      ecosystemBalance: 30.9,
      walletSharePct: 71.2,
      consolidationOpportunity: 4,
      consentStatus: 'granted',
    },
  },
  {
    id: 's005', name: 'Lakshmi Foods Pvt Ltd', segment: 'sme', industry: 'Food Processing', tier: 'gold',
    relationshipSince: 2016, products: ['wcl', 'overdraft', 'letter-of-credit', 'forex'],
    totalRevenue: 58, totalCost: 37, netIncome: 21, raroc: 15.1,
    ecosystem: {
      partnerAccounts: [
        { id: 'pa009', partnerBank: 'ICICI Bank', accountType: 'td', balance: 3.5, avgBalance: 3.2, lastSynced: '2025-03-01' },
        { id: 'pa010', partnerBank: 'HDFC Bank', accountType: 'casa', balance: 4.2, avgBalance: 3.9, lastSynced: '2025-02-28' },
      ],
      internalBalance: 16,
      partnerBalance: 7.7,
      ecosystemBalance: 23.7,
      walletSharePct: 67.5,
      consolidationOpportunity: 4,
      consentStatus: 'granted',
    },
  },

  // SME - Silver (10)
  {
    id: 's006', name: 'Ganesh Chemicals', segment: 'sme', industry: 'Chemicals', tier: 'silver',
    relationshipSince: 2018, products: ['wcl', 'overdraft', 'cash-management'],
    totalRevenue: 24, totalCost: 15, netIncome: 9, raroc: 13.2,
    ecosystem: {
      partnerAccounts: [
        { id: 'pa011', partnerBank: 'Axis Bank', accountType: 'casa', balance: 2.5, avgBalance: 2.1, lastSynced: '2025-02-28' },
        { id: 'pa012', partnerBank: 'Federal Bank', accountType: 'td', balance: 1.5, avgBalance: 1.4, lastSynced: '2025-02-25' },
      ],
      internalBalance: 6,
      partnerBalance: 4.0,
      ecosystemBalance: 10.0,
      walletSharePct: 60.0,
      consolidationOpportunity: 2,
      consentStatus: 'granted',
    },
  },
  {
    id: 's007', name: 'Krishna Packaging Industries', segment: 'sme', industry: 'Packaging', tier: 'silver',
    relationshipSince: 2019, products: ['term-loan', 'casa', 'payments'],
    totalRevenue: 18, totalCost: 11, netIncome: 7, raroc: 12.4,
    ecosystem: {
      partnerAccounts: [
        { id: 'pa013', partnerBank: 'IndusInd Bank', accountType: 'casa', balance: 1.8, avgBalance: 1.5, lastSynced: '2025-03-01' },
      ],
      internalBalance: 5,
      partnerBalance: 1.8,
      ecosystemBalance: 6.8,
      walletSharePct: 73.5,
      consolidationOpportunity: 1,
      consentStatus: 'granted',
    },
  },
  {
    id: 's008', name: 'Rajan Manufacturing Co', segment: 'sme', industry: 'Manufacturing', tier: 'silver',
    relationshipSince: 2017, products: ['wcl', 'term-loan', 'bank-guarantee', 'cash-management'],
    totalRevenue: 35, totalCost: 23, netIncome: 12, raroc: 11.8,
    ecosystem: {
      partnerAccounts: [
        { id: 'pa014', partnerBank: 'HDFC Bank', accountType: 'casa', balance: 4.1, avgBalance: 3.6, lastSynced: '2025-03-02' },
        { id: 'pa015', partnerBank: 'ICICI Bank', accountType: 'cc', balance: 1.5, avgBalance: 1.2, lastSynced: '2025-02-26' },
      ],
      internalBalance: 9,
      partnerBalance: 5.6,
      ecosystemBalance: 14.6,
      walletSharePct: 61.6,
      consolidationOpportunity: 3,
      consentStatus: 'granted',
    },
  },
  {
    id: 's009', name: 'Sai Logistics Pvt Ltd', segment: 'sme', industry: 'Logistics', tier: 'silver',
    relationshipSince: 2019, products: ['overdraft', 'casa', 'payments'],
    totalRevenue: 15, totalCost: 10, netIncome: 5, raroc: 10.8,
    ecosystem: {
      partnerAccounts: [],
      internalBalance: 4,
      partnerBalance: 0,
      ecosystemBalance: 4,
      walletSharePct: 100,
      consolidationOpportunity: 0,
      consentStatus: 'revoked',
    },
  },
  {
    id: 's010', name: 'Nair Electronics', segment: 'sme', industry: 'Electronics', tier: 'silver',
    relationshipSince: 2020, products: ['wcl', 'overdraft', 'forex'],
    totalRevenue: 20, totalCost: 13, netIncome: 7, raroc: 14.0,
    ecosystem: {
      partnerAccounts: [
        { id: 'pa016', partnerBank: 'Kotak Mahindra Bank', accountType: 'casa', balance: 2.8, avgBalance: 2.4, lastSynced: '2025-03-01' },
      ],
      internalBalance: 5,
      partnerBalance: 2.8,
      ecosystemBalance: 7.8,
      walletSharePct: 64.1,
      consolidationOpportunity: 1.5,
      consentStatus: 'granted',
    },
  },
  {
    id: 's011', name: 'Verma FMCG Distributors', segment: 'sme', industry: 'FMCG Distribution', tier: 'silver',
    relationshipSince: 2018, products: ['wcl', 'casa', 'payments', 'cash-management'],
    totalRevenue: 30, totalCost: 19, netIncome: 11, raroc: 15.6,
    ecosystem: {
      partnerAccounts: [
        { id: 'pa017', partnerBank: 'Axis Bank', accountType: 'casa', balance: 3.2, avgBalance: 2.8, lastSynced: '2025-03-01' },
        { id: 'pa018', partnerBank: 'HDFC Bank', accountType: 'td', balance: 2.0, avgBalance: 1.9, lastSynced: '2025-02-28' },
      ],
      internalBalance: 8,
      partnerBalance: 5.2,
      ecosystemBalance: 13.2,
      walletSharePct: 60.6,
      consolidationOpportunity: 3,
      consentStatus: 'granted',
    },
  },
  {
    id: 's012', name: 'Jain Building Materials', segment: 'sme', industry: 'Building Materials', tier: 'silver',
    relationshipSince: 2020, products: ['term-loan', 'overdraft', 'casa'],
    totalRevenue: 22, totalCost: 14, netIncome: 8, raroc: 11.5,
    ecosystem: {
      partnerAccounts: [],
      internalBalance: 6,
      partnerBalance: 0,
      ecosystemBalance: 6,
      walletSharePct: 100,
      consolidationOpportunity: 0,
      consentStatus: 'revoked',
    },
  },
  {
    id: 's013', name: 'Agarwal Garments Export', segment: 'sme', industry: 'Garments', tier: 'silver',
    relationshipSince: 2017, products: ['wcl', 'letter-of-credit', 'forex'],
    totalRevenue: 27, totalCost: 18, netIncome: 9, raroc: 12.1,
    ecosystem: {
      partnerAccounts: [
        { id: 'pa019', partnerBank: 'ICICI Bank', accountType: 'casa', balance: 3.5, avgBalance: 3.0, lastSynced: '2025-02-27' },
        { id: 'pa020', partnerBank: 'IndusInd Bank', accountType: 'td', balance: 1.2, avgBalance: 1.1, lastSynced: '2025-02-20' },
      ],
      internalBalance: 7,
      partnerBalance: 4.7,
      ecosystemBalance: 11.7,
      walletSharePct: 59.8,
      consolidationOpportunity: 2.5,
      consentStatus: 'granted',
    },
  },
  {
    id: 's014', name: 'Bhargava IT Services', segment: 'sme', industry: 'IT Services', tier: 'silver',
    relationshipSince: 2019, products: ['casa', 'overdraft', 'payments', 'forex'],
    totalRevenue: 16, totalCost: 9, netIncome: 7, raroc: 18.2,
    ecosystem: {
      partnerAccounts: [],
      internalBalance: 4,
      partnerBalance: 0,
      ecosystemBalance: 4,
      walletSharePct: 100,
      consolidationOpportunity: 0,
      consentStatus: 'pending',
    },
  },
  {
    id: 's015', name: 'Deshmukh Agri-Tech', segment: 'sme', industry: 'Agri-Processing', tier: 'silver',
    relationshipSince: 2018, products: ['wcl', 'term-loan', 'cash-management'],
    totalRevenue: 32, totalCost: 22, netIncome: 10, raroc: 11.0,
    ecosystem: {
      partnerAccounts: [
        { id: 'pa021', partnerBank: 'Federal Bank', accountType: 'casa', balance: 2.2, avgBalance: 1.9, lastSynced: '2025-02-28' },
        { id: 'pa022', partnerBank: 'Axis Bank', accountType: 'cc', balance: 0.8, avgBalance: 0.6, lastSynced: '2025-02-25' },
      ],
      internalBalance: 8,
      partnerBalance: 3.0,
      ecosystemBalance: 11.0,
      walletSharePct: 72.7,
      consolidationOpportunity: 1.5,
      consentStatus: 'granted',
    },
  },

  // SME - Standard (10)
  {
    id: 's016', name: 'Reddy Pharma Traders', segment: 'sme', industry: 'Pharma', tier: 'standard',
    relationshipSince: 2021, products: ['wcl', 'casa', 'payments'],
    totalRevenue: 10, totalCost: 7, netIncome: 3, raroc: 9.5,
    ecosystem: {
      partnerAccounts: [
        { id: 'pa023', partnerBank: 'HDFC Bank', accountType: 'casa', balance: 1.2, avgBalance: 1.0, lastSynced: '2025-02-28' },
      ],
      internalBalance: 3,
      partnerBalance: 1.2,
      ecosystemBalance: 4.2,
      walletSharePct: 71.4,
      consolidationOpportunity: 0.5,
      consentStatus: 'granted',
    },
  },
  {
    id: 's017', name: 'Pillai Jewellery Works', segment: 'sme', industry: 'Jewellery', tier: 'standard',
    relationshipSince: 2022, products: ['overdraft', 'casa', 'fixed-deposit'],
    totalRevenue: 8, totalCost: 5, netIncome: 3, raroc: 12.8,
    ecosystem: {
      partnerAccounts: [],
      internalBalance: 2.5,
      partnerBalance: 0,
      ecosystemBalance: 2.5,
      walletSharePct: 100,
      consolidationOpportunity: 0,
      consentStatus: 'revoked',
    },
  },
  {
    id: 's018', name: 'Saxena Chemicals Pvt Ltd', segment: 'sme', industry: 'Chemicals', tier: 'standard',
    relationshipSince: 2021, products: ['wcl', 'overdraft', 'bank-guarantee'],
    totalRevenue: 12, totalCost: 8, netIncome: 4, raroc: 10.2,
    ecosystem: {
      partnerAccounts: [],
      internalBalance: 3,
      partnerBalance: 0,
      ecosystemBalance: 3,
      walletSharePct: 100,
      consolidationOpportunity: 0,
      consentStatus: 'revoked',
    },
  },
  {
    id: 's019', name: 'Kapoor Textiles & Fabrics', segment: 'sme', industry: 'Textiles', tier: 'standard',
    relationshipSince: 2022, products: ['term-loan', 'casa'],
    totalRevenue: 7, totalCost: 5, netIncome: 2, raroc: 8.5,
    ecosystem: {
      partnerAccounts: [
        { id: 'pa024', partnerBank: 'Kotak Mahindra Bank', accountType: 'casa', balance: 0.8, avgBalance: 0.6, lastSynced: '2025-02-20' },
      ],
      internalBalance: 2,
      partnerBalance: 0.8,
      ecosystemBalance: 2.8,
      walletSharePct: 71.4,
      consolidationOpportunity: 0.5,
      consentStatus: 'granted',
    },
  },
  {
    id: 's020', name: 'Choudhary Food Products', segment: 'sme', industry: 'Food Processing', tier: 'standard',
    relationshipSince: 2023, products: ['wcl', 'casa', 'payments'],
    totalRevenue: 6, totalCost: 4, netIncome: 2, raroc: 9.8,
    ecosystem: {
      partnerAccounts: [],
      internalBalance: 1.5,
      partnerBalance: 0,
      ecosystemBalance: 1.5,
      walletSharePct: 100,
      consolidationOpportunity: 0,
      consentStatus: 'pending',
    },
  },
  {
    id: 's021', name: 'Iyer Manufacturing Works', segment: 'sme', industry: 'Manufacturing', tier: 'standard',
    relationshipSince: 2021, products: ['term-loan', 'overdraft', 'casa'],
    totalRevenue: 14, totalCost: 10, netIncome: 4, raroc: 10.1,
    ecosystem: {
      partnerAccounts: [
        { id: 'pa025', partnerBank: 'ICICI Bank', accountType: 'casa', balance: 1.5, avgBalance: 1.2, lastSynced: '2025-02-28' },
        { id: 'pa026', partnerBank: 'HDFC Bank', accountType: 'td', balance: 0.8, avgBalance: 0.7, lastSynced: '2025-02-25' },
      ],
      internalBalance: 3.5,
      partnerBalance: 2.3,
      ecosystemBalance: 5.8,
      walletSharePct: 60.3,
      consolidationOpportunity: 1,
      consentStatus: 'granted',
    },
  },
  {
    id: 's022', name: 'Bansal Auto Components', segment: 'sme', industry: 'Auto Parts', tier: 'standard',
    relationshipSince: 2022, products: ['wcl', 'overdraft', 'cash-management'],
    totalRevenue: 11, totalCost: 8, netIncome: 3, raroc: 9.2,
    ecosystem: {
      partnerAccounts: [
        { id: 'pa027', partnerBank: 'Axis Bank', accountType: 'casa', balance: 1.1, avgBalance: 0.9, lastSynced: '2025-03-01' },
      ],
      internalBalance: 3,
      partnerBalance: 1.1,
      ecosystemBalance: 4.1,
      walletSharePct: 73.2,
      consolidationOpportunity: 0.5,
      consentStatus: 'granted',
    },
  },
  {
    id: 's023', name: 'Bhatia Logistics Services', segment: 'sme', industry: 'Logistics', tier: 'standard',
    relationshipSince: 2023, products: ['overdraft', 'casa', 'payments'],
    totalRevenue: 5, totalCost: 3.5, netIncome: 1.5, raroc: 8.2,
    ecosystem: {
      partnerAccounts: [],
      internalBalance: 1.2,
      partnerBalance: 0,
      ecosystemBalance: 1.2,
      walletSharePct: 100,
      consolidationOpportunity: 0,
      consentStatus: 'pending',
    },
  },
  {
    id: 's024', name: 'Malhotra Electronics Hub', segment: 'sme', industry: 'Electronics', tier: 'standard',
    relationshipSince: 2022, products: ['wcl', 'casa', 'fixed-deposit'],
    totalRevenue: 9, totalCost: 6, netIncome: 3, raroc: 11.5,
    ecosystem: {
      partnerAccounts: [
        { id: 'pa028', partnerBank: 'IndusInd Bank', accountType: 'casa', balance: 0.9, avgBalance: 0.7, lastSynced: '2025-02-27' },
      ],
      internalBalance: 2.5,
      partnerBalance: 0.9,
      ecosystemBalance: 3.4,
      walletSharePct: 73.5,
      consolidationOpportunity: 0.5,
      consentStatus: 'granted',
    },
  },
  {
    id: 's025', name: 'Singh Building Supplies', segment: 'sme', industry: 'Building Materials', tier: 'standard',
    relationshipSince: 2023, products: ['term-loan', 'casa'],
    totalRevenue: 5.5, totalCost: 4, netIncome: 1.5, raroc: 8.8,
    ecosystem: {
      partnerAccounts: [],
      internalBalance: 1.5,
      partnerBalance: 0,
      ecosystemBalance: 1.5,
      walletSharePct: 100,
      consolidationOpportunity: 0,
      consentStatus: 'revoked',
    },
  },
];

export function getCustomersBySegment(segment: string): Customer[] {
  return CUSTOMERS.filter((c) => c.segment === segment);
}

export function getCustomer(id: string): Customer | undefined {
  return CUSTOMERS.find((c) => c.id === id);
}

export function getTopCustomersByProfitability(count: number): Customer[] {
  return [...CUSTOMERS].sort((a, b) => b.netIncome - a.netIncome).slice(0, count);
}
