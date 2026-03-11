// ==========================================
// ValueMap Prism - Core Type Definitions
// ==========================================

export type Role = 'executive' | 'segment-head' | 'group-head' | 'product-manager' | 'relationship-manager';

export type Segment = 'corporate' | 'sme' | 'retail' | 'investment';

export type ProductCategory = 'interest' | 'fee-commission' | 'investment' | 'ancillary';

export type ProductGroupType = 'assets' | 'liabilities' | 'trade-finance' | 'transaction-banking' | 'investment-products' | 'ancillary-services';

export interface Product {
  id: string;
  name: string;
  group: ProductGroupType;
  category: ProductCategory;
  segments: Segment[];
  averageRate: number;       // percentage
  benchmarkRate: number;     // percentage
  totalVolume: number;       // in millions
  utilizationRate: number;   // percentage
}

export interface ProductGroup {
  id: ProductGroupType;
  name: string;
  category: ProductCategory;
  products: string[];        // product IDs
}

export interface Customer {
  id: string;
  name: string;
  segment: Segment;
  industry: string;
  tier: 'platinum' | 'gold' | 'silver' | 'standard';
  relationshipSince: number; // year
  products: string[];        // product IDs
  totalRevenue: number;
  totalCost: number;
  netIncome: number;
  raroc: number;
  ecosystem?: EcosystemData;
}

export interface PartnerBankAccount {
  id: string;
  partnerBank: string;        // e.g., "HDFC Bank", "ICICI Bank"
  accountType: 'casa' | 'td' | 'cc' | 'od';
  balance: number;            // in millions (₹)
  avgBalance: number;         // average monthly balance
  lastSynced: string;         // ISO date string
}

export interface EcosystemData {
  partnerAccounts: PartnerBankAccount[];
  internalBalance: number;    // total balance at our bank (₹M)
  partnerBalance: number;     // total balance at partner banks (₹M)
  ecosystemBalance: number;   // combined total (₹M)
  walletSharePct: number;     // our share percentage
  consolidationOpportunity: number; // estimated value if consolidated (₹M)
  consentStatus: 'granted' | 'revoked' | 'pending';
}

export interface KPIData {
  label: string;
  value: number;
  previousValue: number;
  unit: 'currency' | 'percentage' | 'ratio' | 'number';
  trend: 'up' | 'down' | 'flat';
  trendIsPositive: boolean;  // is the trend direction good?
}

export interface MonthlyData {
  month: string;             // "Jan 2025", "Feb 2025", etc.
  revenue: number;
  costOfFunds: number;
  operatingCost: number;
  riskCost: number;
  netIncome: number;
  nim: number;
  raroc: number;
  roa: number;
  roe: number;
  feeIncome: number;
  interestIncome: number;
}

export interface SegmentData {
  id: Segment;
  name: string;
  revenue: number;
  costOfFunds: number;
  operatingCost: number;
  riskCost: number;
  netIncome: number;
  customerCount: number;
  productCount: number;
  raroc: number;
  roa: number;
  roe: number;
  nim: number;
  monthlyData: MonthlyData[];
}

export interface ProductPerformance {
  productId: string;
  productName: string;
  group: ProductGroupType;
  revenue: number;
  costOfFunds: number;
  operatingCost: number;
  riskCost: number;
  netIncome: number;
  volume: number;
  yield: number;
  raroc: number;
  nim: number;
  customerCount: number;
  monthlyData: MonthlyData[];
}

export interface CustomerProduct {
  productId: string;
  productName: string;
  volume: number;
  revenue: number;
  costOfFunds: number;
  netIncome: number;
  rate: number;
  commitmentAmount: number;
  actualAmount: number;
}

export interface SimulationInput {
  productId: string;
  rateChangeBps: number;      // basis points change
  volumeChangePct: number;    // percentage change
  cofChangeBps: number;       // cost of funds change in bps
}

export interface SimulationResult {
  original: {
    revenue: number;
    nim: number;
    netIncome: number;
    raroc: number;
  };
  simulated: {
    revenue: number;
    nim: number;
    netIncome: number;
    raroc: number;
  };
  delta: {
    revenue: number;
    nim: number;
    netIncome: number;
    raroc: number;
  };
}

export interface RoleConfig {
  id: Role;
  label: string;
  shortLabel: string;
  description: string;
  defaultPath: string;
}

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  phase: number;
  roles: Role[];
  children?: NavItem[];
}
