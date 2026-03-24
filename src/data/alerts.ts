// ==========================================
// ValueMap Prism - Advisory Alerts
// Retention, Seasonal, Cross-sell, SMA warnings
// ==========================================

import type { AdvisoryAlert, AlertType, AlertSeverity } from '@/types';

export const ADVISORY_ALERTS: AdvisoryAlert[] = [
  // --- Retention Risk (3) ---
  {
    id: 'alert-001',
    type: 'retention-risk',
    severity: 'high',
    clientId: 's005',
    clientName: 'Bharat Seeds & Grains',
    productId: 'CC',
    title: 'CC utilisation drop: Bharat Seeds & Grains',
    description: 'Cash Credit utilisation dropped 38% vs seasonal baseline (monsoon-adjusted). Average drawdown fell from ₹2.8Cr to ₹1.7Cr over last 3 months.',
    suggestedAction: 'Schedule RM visit to understand working capital needs. Consider offering competitive CC renewal rate before limit review.',
    metric: 'CC Utilisation',
    actual: 42,
    threshold: 70,
    createdAt: '2026-03-15',
    href: '/dashboard/clients/s005',
  },
  {
    id: 'alert-002',
    type: 'retention-risk',
    severity: 'high',
    clientId: 's010',
    clientName: 'Vishwa Building Materials',
    productId: 'OD',
    title: 'OD utilisation drop: Vishwa Building Materials',
    description: 'Overdraft utilisation declined 35% from seasonal norm. Client may be shifting working capital to competitor facility.',
    suggestedAction: 'Review competitor pricing intelligence. Propose bundled OD + CA rate to retain operating account.',
    metric: 'OD Utilisation',
    actual: 28,
    threshold: 58,
    createdAt: '2026-03-12',
    href: '/dashboard/clients/s010',
  },
  {
    id: 'alert-003',
    type: 'retention-risk',
    severity: 'medium',
    clientId: 's016',
    clientName: 'Verma Fashion Retail',
    productId: 'CC',
    title: 'Declining CC usage: Verma Fashion Retail',
    description: 'Post-festival CC drawdown did not recover to baseline levels. Q1 utilisation 32% below seasonal average.',
    suggestedAction: 'Assess if inventory cycle has shifted. Consider seasonal limit flex product.',
    metric: 'CC Utilisation',
    actual: 38,
    threshold: 56,
    createdAt: '2026-03-10',
    href: '/dashboard/clients/s016',
  },

  // --- Seasonal Opportunity (3) ---
  {
    id: 'alert-004',
    type: 'seasonal-opportunity',
    severity: 'medium',
    clientId: 's001',
    clientName: 'Ganesh Textiles Pvt Ltd',
    title: 'Harvest season deposit opportunity: Ganesh Textiles',
    description: 'Historical pattern shows 22% revenue uplift in Oct-Dec. Current wallet share is only 28% — ₹12Cr sits with HDFC Bank. Seasonal index for next month: 1.22.',
    suggestedAction: 'Proactive TD offer at MCLR+15bps for harvest proceeds. Target ₹5Cr deposit mobilisation from HDFC account.',
    metric: 'Seasonal Index',
    actual: 1.22,
    threshold: 1.2,
    createdAt: '2026-03-18',
    href: '/dashboard/clients/s001',
  },
  {
    id: 'alert-005',
    type: 'seasonal-opportunity',
    severity: 'medium',
    clientId: 's006',
    clientName: 'Mehta Auto Parts',
    title: 'Q4 capex draw-down opportunity: Mehta Auto Parts',
    description: 'Q4 capex season approaching (Jan-Mar). Historical pattern shows 27% revenue uplift. Client has ₹6.1Cr at Kotak — opportunity to fund capex from our TL.',
    suggestedAction: 'Pre-approved TL top-up offer for capex season. Bundle with BG facility for equipment procurement.',
    metric: 'Seasonal Index',
    actual: 1.27,
    threshold: 1.2,
    createdAt: '2026-03-18',
    href: '/dashboard/clients/s006',
  },
  {
    id: 'alert-006',
    type: 'seasonal-opportunity',
    severity: 'low',
    clientId: 's017',
    clientName: 'Singh FMCG Distributors',
    title: 'Festival season stocking: Singh FMCG Distributors',
    description: 'Festival season approaching with seasonal index at 1.24. Client typically increases CC drawdown by 30% for inventory build-up.',
    suggestedAction: 'Offer enhanced CC limit for festival season with auto-revert post-Diwali.',
    metric: 'Seasonal Index',
    actual: 1.24,
    threshold: 1.2,
    createdAt: '2026-03-18',
    href: '/dashboard/clients/s017',
  },

  // --- Cross-sell (3) ---
  {
    id: 'alert-007',
    type: 'cross-sell',
    severity: 'high',
    clientId: 's001',
    clientName: 'Ganesh Textiles Pvt Ltd',
    title: 'Wallet consolidation: Ganesh Textiles (28% wallet share)',
    description: 'AIS data shows ₹12Cr deposits at HDFC Bank vs ₹4.7Cr with us. Wallet share at 28% — lowest among gold-tier clients. Consolidation opportunity: ₹8.5Cr.',
    suggestedAction: 'TD campaign with preferential rate. Offer CASA sweep-to-TD for idle balances. Target wallet share improvement to 50%+.',
    metric: 'Wallet Share',
    actual: 28,
    threshold: 50,
    createdAt: '2026-03-14',
    href: '/dashboard/ecosystem/s001',
  },
  {
    id: 'alert-008',
    type: 'cross-sell',
    severity: 'high',
    clientId: 's009',
    clientName: 'Sunrise Infrastructure',
    productId: 'TD',
    title: 'Deposit consolidation: Sunrise Infrastructure',
    description: 'Client holds ₹9Cr at HDFC Bank (CASA). Our wallet share is 58%. Relationship is 11 years old — deep enough for consolidation conversation.',
    suggestedAction: 'Propose linked CA-TD structure. Offer relationship pricing on TL/CC conditioned on deposit migration.',
    metric: 'Wallet Share',
    actual: 58,
    threshold: 70,
    createdAt: '2026-03-13',
    href: '/dashboard/ecosystem/s009',
  },
  {
    id: 'alert-009',
    type: 'cross-sell',
    severity: 'medium',
    clientId: 's007',
    clientName: 'Rathi Steel Works',
    title: 'Multi-product deepening: Rathi Steel Works',
    description: 'Platinum client with ₹13Cr at competitors (ICICI + IndusInd). Already holds 6 products but wallet share at 66%. Highest revenue client — worth prioritising.',
    suggestedAction: 'Executive relationship review. Propose comprehensive banking arrangement with preferential pricing across all products.',
    metric: 'Wallet Share',
    actual: 66,
    threshold: 75,
    createdAt: '2026-03-11',
    href: '/dashboard/ecosystem/s007',
  },

  // --- SMA Early Warning (2) ---
  {
    id: 'alert-010',
    type: 'sma-early-warning',
    severity: 'critical',
    clientId: 's009',
    clientName: 'Sunrise Infrastructure',
    productId: 'TL',
    title: 'SMA-0 flag: Sunrise Infrastructure',
    description: 'Term Loan account classified SMA-0 (1-30 days overdue). Client in infrastructure sector facing receivables delay. BBB+ rating under review.',
    suggestedAction: 'Immediate RM engagement. Review cash flow projections. Consider restructuring timeline before SMA-1 trigger.',
    metric: 'Days Past Due',
    actual: 18,
    threshold: 0,
    createdAt: '2026-03-08',
    href: '/dashboard/clients/s009',
  },
  {
    id: 'alert-011',
    type: 'sma-early-warning',
    severity: 'high',
    clientId: 's012',
    clientName: 'Trivedi Electronics',
    productId: 'CC',
    title: 'Over-limit breach: Trivedi Electronics CC',
    description: 'Cash Credit peak utilisation (₹5.2Cr) exceeded sanctioned limit (₹4.5Cr) by 15.6%. Irregular drawdown pattern detected.',
    suggestedAction: 'Review limit adequacy. If business-driven, propose enhanced limit with collateral top-up. Monitor for repeat breaches.',
    metric: 'Peak Utilisation vs Limit',
    actual: 115.6,
    threshold: 100,
    createdAt: '2026-03-05',
    href: '/dashboard/clients/s012',
  },

  // --- Threshold Breach (1) ---
  {
    id: 'alert-012',
    type: 'threshold-breach',
    severity: 'medium',
    clientId: 's018',
    clientName: 'Agarwal Food & Beverage',
    title: 'NIM below threshold: Agarwal Food & Beverage',
    description: 'Client NIM at 2.95% — below segment minimum of 3.10%. High transaction volume with low margin. Payments client profile.',
    suggestedAction: 'Review fee structure for transaction banking. Consider minimum balance requirements or tiered pricing.',
    metric: 'NIM',
    actual: 2.95,
    threshold: 3.10,
    createdAt: '2026-03-16',
    href: '/dashboard/clients/s018',
  },
];

// --------------- Helpers ---------------

export function getAlertsByType(type: AlertType): AdvisoryAlert[] {
  return ADVISORY_ALERTS.filter((a) => a.type === type);
}

export function getAlertsBySeverity(severity: AlertSeverity): AdvisoryAlert[] {
  return ADVISORY_ALERTS.filter((a) => a.severity === severity);
}

export function getAlertsForClient(clientId: string): AdvisoryAlert[] {
  return ADVISORY_ALERTS.filter((a) => a.clientId === clientId);
}
