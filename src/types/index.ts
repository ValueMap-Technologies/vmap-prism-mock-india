// ==========================================
// ValueMap Prism - Core Type Definitions
// Aligned to POC Scope Document v2.0
// ==========================================

// --- Roles (4 roles per scope, no executive) ---
export type Role = 'segment-head' | 'group-head' | 'product-manager' | 'relationship-manager';

// --- Segment: SME only per scope ---
export type Segment = 'sme';

// --- Product codes per scope hierarchy ---
export type ProductCode = 'TL' | 'CC' | 'OD' | 'CA' | 'SA' | 'TD' | 'LC' | 'BG' | 'FX' | 'FTF';

export type ProductGroupType = 'assets' | 'liabilities' | 'trade-finance' | 'transaction-banking';

export type ProductType = 'lending' | 'deposit' | 'trade' | 'treasury';

export type EntitlementStatus = 'entitled' | 'context';

// --- Seasonal Archetypes (5 per scope) ---
export type SeasonalArchetype =
  | 'harvest-depositor'
  | 'q4-capex-spender'
  | 'trade-cycle-trader'
  | 'festival-retailer'
  | 'steady-state-operator';

export const ARCHETYPE_LABELS: Record<SeasonalArchetype, string> = {
  'harvest-depositor': 'Harvest Depositor',
  'q4-capex-spender': 'Q4 Capex Spender',
  'trade-cycle-trader': 'Trade Cycle Trader',
  'festival-retailer': 'Festival Retailer',
  'steady-state-operator': 'Steady-State Operator',
};

export const ARCHETYPE_DESCRIPTIONS: Record<SeasonalArchetype, string> = {
  'harvest-depositor': 'High deposit accumulation patterns aligned to harvest cycles',
  'q4-capex-spender': 'Year-end capital expenditure surges with seasonal draw-downs',
  'trade-cycle-trader': 'Traditional trade & inventory cycle behaviour with LC/BG spikes',
  'festival-retailer': 'Seasonal retail spikes linked to festivals (Diwali, year-end)',
  'steady-state-operator': 'Consistent, non-seasonal behaviour with predictable cash flows',
};

// --- Product ---
export interface Product {
  id: ProductCode;
  name: string;
  group: ProductGroupType;
  type: ProductType;
  entitlement: EntitlementStatus;
  averageRate: number;
  benchmarkRate: number;
  totalVolume: number;       // ₹ Crores
  utilizationRate: number;
}

export interface ProductGroup {
  id: ProductGroupType;
  name: string;
  products: ProductCode[];
}

// --- Customer (25 SME) ---
export interface Customer {
  id: string;
  name: string;
  segment: Segment;
  industry: string;
  tier: 'platinum' | 'gold' | 'silver' | 'standard';
  relationshipSince: number;
  archetype: SeasonalArchetype;
  riskBand: 'A' | 'A-' | 'BBB+' | 'BBB' | 'BBB-';
  products: ProductCode[];
  totalRevenue: number;      // ₹M
  totalCost: number;
  netIncome: number;
  raroc: number;
  nim: number;
  smaStatus: 'regular' | 'sma-0' | 'sma-1' | 'sma-2';
  churnProbability: number;  // 0-1
  priceSensitivity: 'highly-sensitive' | 'moderate' | 'inelastic';
  ecosystem?: EcosystemData;
  monthlyData: MonthlyData[];
  productHoldings: CustomerProduct[];
}

export interface PartnerBankAccount {
  id: string;
  partnerBank: string;
  accountType: 'casa' | 'td' | 'od';
  balance: number;
  avgBalance: number;
  lastSynced: string;
}

export interface EcosystemData {
  partnerAccounts: PartnerBankAccount[];
  internalBalance: number;
  partnerBalance: number;
  ecosystemBalance: number;
  walletSharePct: number;
  consolidationOpportunity: number;
  consentStatus: 'granted' | 'revoked' | 'expired' | 'pending';
  consentGrantedDate?: string;
  consentExpiryDate?: string;
  consentRevokedDate?: string;
  accessLog?: AISAccessLogEntry[];
}

export interface AISAccessLogEntry {
  timestamp: string;
  action: 'pull' | 'denied';
  reason?: string;
}

export interface CustomerProduct {
  productId: ProductCode;
  productName: string;
  volume: number;           // ₹Cr
  revenue: number;          // ₹M
  costOfFunds: number;
  netIncome: number;
  rate: number;
  spread: number;
  commitmentAmount: number;
  actualAmount: number;
  limitAmount?: number;     // for CC/OD
  peakUtilisation?: number; // for CC/OD
}

// --- Monthly Data (36 months FY24-FY26) ---
export interface MonthlyData {
  month: string;             // "Apr 2023", "May 2023", ... "Mar 2026"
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

// --- Segment Data ---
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

// --- Product Performance ---
export interface ProductPerformance {
  productId: ProductCode;
  productName: string;
  group: ProductGroupType;
  entitlement: EntitlementStatus;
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

// --- Pricing ---
export interface MCLRHistory {
  date: string;
  overnight: number;
  oneMonth: number;
  threeMonth: number;
  sixMonth: number;
  oneYear: number;
}

export interface PricingData {
  mclrHistory: MCLRHistory[];
  repoRate: { date: string; rate: number }[];
  clientSpreads: { clientId: string; clientName: string; productId: ProductCode; spread: number; benchmark: number; effectiveRate: number }[];
}

// --- Advisory Alerts ---
export type AlertSeverity = 'critical' | 'high' | 'medium' | 'low';
export type AlertType = 'retention-risk' | 'seasonal-opportunity' | 'cross-sell' | 'sma-early-warning' | 'threshold-breach' | 'commitment-breach';

export interface AdvisoryAlert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  clientId?: string;
  clientName?: string;
  productId?: ProductCode;
  title: string;
  description: string;
  suggestedAction: string;
  metric?: string;
  actual?: number;
  threshold?: number;
  createdAt: string;
  href: string;
}

// --- Simulation ---
export type SimulationMode = 'rate-change' | 'agri-stress' | 'multi-variable' | 'monte-carlo' | 'sensitivity';

export interface SimulationInput {
  mode: SimulationMode;
  productId?: ProductCode;
  rateChangeBps?: number;
  volumeChangePct?: number;
  cofChangeBps?: number;
  depositChangePct?: number;
  feeChangePct?: number;
  elasticity?: 'optimistic' | 'base' | 'pessimistic';
  monteCarloIterations?: number;
}

export interface SimulationResult {
  original: { revenue: number; nim: number; netIncome: number; raroc: number };
  simulated: { revenue: number; nim: number; netIncome: number; raroc: number };
  delta: { revenue: number; nim: number; netIncome: number; raroc: number };
}

export interface MonteCarloResult {
  iterations: number;
  var95: number;
  probabilityOfLoss: number;
  meanProfit: number;
  distribution: { bucket: string; count: number }[];
}

export interface SensitivityResult {
  variable: string;
  lowImpact: number;
  highImpact: number;
  baseValue: number;
}

// --- ML Model Results ---
export interface ChurnPrediction {
  clientId: string;
  clientName: string;
  probability: number;
  riskLevel: 'high' | 'medium' | 'low';
  drivers: { factor: string; contribution: number }[];
}

export interface ForecastResult {
  month: string;
  forecast: number;
  lowerBound: number;
  upperBound: number;
}

export interface AnomalyResult {
  clientId: string;
  clientName: string;
  metric: string;
  actual: number;
  expected: number;
  deviationPct: number;
  month: string;
}

export interface SHAPDriver {
  feature: string;
  value: number;
  direction: 'positive' | 'negative';
  category: 'rate' | 'volume' | 'fee' | 'risk' | 'cost';
}

// --- Proposals ---
export type ProposalStatus = 'draft' | 'submitted' | 'approved' | 'rejected' | 'expired';
export type ProposalType = 'repricing' | 'cross-sell' | 'limit-enhancement' | 'new-product';

export interface Proposal {
  id: string;
  type: ProposalType;
  clientId: string;
  clientName: string;
  productId?: ProductCode;
  title: string;
  description: string;
  status: ProposalStatus;
  createdBy: string;
  createdAt: string;
  currentRate?: number;
  proposedRate?: number;
  estimatedRevenueImpact: number;
  estimatedNIIImpact: number;
  reviewNotes?: string;
}

// --- Commitments ---
export type CommitmentStatus = 'green' | 'amber' | 'red';

export interface Commitment {
  id: string;
  clientId: string;
  clientName: string;
  productId: ProductCode;
  productName: string;
  metric: string;
  committedValue: number;
  actualValue: number;
  variance: number;
  variancePct: number;
  status: CommitmentStatus;
  dueDate: string;
  breachCount: number;
}

// --- Seasonal Pattern ---
export interface SeasonalPattern {
  archetype: SeasonalArchetype;
  monthlyIndices: number[];   // 12 values, 1.0 = baseline
  peakMonths: string[];
  troughMonths: string[];
  amplitude: number;           // seasonal swing magnitude
}

// --- UI Enhancement Types ---
export type RowStatus = 'risk' | 'opportunity' | 'pending' | 'warning' | 'neutral';
export type ActionType = 'reprice' | 'cross-sell' | 'retain' | 'monitor' | 'escalate' | 'renew';
export type Priority = 'high' | 'medium' | 'low';

// --- Config Types ---
export interface KPIData {
  label: string;
  value: number;
  previousValue: number;
  unit: 'currency' | 'percentage' | 'ratio' | 'number';
  trend: 'up' | 'down' | 'flat';
  trendIsPositive: boolean;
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
