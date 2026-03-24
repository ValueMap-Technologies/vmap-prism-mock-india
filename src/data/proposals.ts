// ==========================================
// ValueMap Prism - Sample Proposals
// Repricing, Cross-sell, Limit Enhancement
// ==========================================

import type { Proposal, ProposalStatus, ProductCode } from '@/types';

export const PROPOSALS: Proposal[] = [
  // --- Repricing (3) ---
  {
    id: 'prop-001',
    type: 'repricing',
    clientId: 's001',
    clientName: 'Ganesh Textiles Pvt Ltd',
    productId: 'TL',
    title: 'TL rate reduction for Ganesh Textiles — wallet consolidation',
    description: 'Propose 25bps TL rate cut (10.50% → 10.25%) conditioned on ₹5Cr TD migration from HDFC Bank. Net NII impact positive due to deposit gain.',
    status: 'submitted',
    createdBy: 'RM – Rajesh Kumar',
    createdAt: '2026-03-10',
    currentRate: 10.50,
    proposedRate: 10.25,
    estimatedRevenueImpact: -0.45,  // ₹M — rate reduction
    estimatedNIIImpact: 1.85,       // ₹M — net positive from deposit consolidation
    reviewNotes: 'Pending Product Head approval. Wallet share improvement from 28% to ~45% projected.',
  },
  {
    id: 'prop-002',
    type: 'repricing',
    clientId: 's007',
    clientName: 'Rathi Steel Works',
    productId: 'CC',
    title: 'CC repricing for Rathi Steel — retention post prepayment',
    description: 'After partial TL prepayment, offer CC rate reduction (11.25% → 10.90%) to retain operating account relationship and prevent further attrition.',
    status: 'approved',
    createdBy: 'RM – Anita Sharma',
    createdAt: '2026-02-28',
    currentRate: 11.25,
    proposedRate: 10.90,
    estimatedRevenueImpact: -0.33,
    estimatedNIIImpact: -0.33,
    reviewNotes: 'Approved by Product Head. Platinum client retention priority. Review in 6 months.',
  },
  {
    id: 'prop-003',
    type: 'repricing',
    clientId: 's005',
    clientName: 'Bharat Seeds & Grains',
    productId: 'CC',
    title: 'CC rate adjustment for Bharat Seeds — retention risk',
    description: 'High churn probability (28%). Propose 15bps rate cut on CC to competitive level. Client is price-sensitive.',
    status: 'rejected',
    createdBy: 'RM – Suresh Patel',
    createdAt: '2026-02-15',
    currentRate: 11.25,
    proposedRate: 11.10,
    estimatedRevenueImpact: -0.14,
    estimatedNIIImpact: -0.14,
    reviewNotes: 'Rejected — BBB risk band does not support further rate concession without collateral enhancement.',
  },

  // --- Cross-sell (3) ---
  {
    id: 'prop-004',
    type: 'cross-sell',
    clientId: 's001',
    clientName: 'Ganesh Textiles Pvt Ltd',
    productId: 'TD',
    title: 'TD cross-sell to Ganesh Textiles — harvest deposit capture',
    description: 'Offer preferential TD rate (7.25% vs standard 7.0%) for harvest season deposits. Target ₹5Cr from HDFC Bank relationship.',
    status: 'draft',
    createdBy: 'RM – Rajesh Kumar',
    createdAt: '2026-03-18',
    estimatedRevenueImpact: 3.6,
    estimatedNIIImpact: 1.2,
  },
  {
    id: 'prop-005',
    type: 'cross-sell',
    clientId: 's022',
    clientName: 'TechVista IT Services',
    productId: 'LC',
    title: 'LC facility for TechVista — international expansion',
    description: 'Client expanding to APAC markets. Propose LC facility of ₹8Cr to capture trade finance opportunity currently handled by ICICI Bank.',
    status: 'submitted',
    createdBy: 'RM – Meera Deshmukh',
    createdAt: '2026-03-05',
    estimatedRevenueImpact: 1.2,
    estimatedNIIImpact: 0.85,
    reviewNotes: 'Under review by Trade Finance team. Credit assessment in progress.',
  },
  {
    id: 'prop-006',
    type: 'cross-sell',
    clientId: 's006',
    clientName: 'Mehta Auto Parts',
    productId: 'FTF',
    title: 'Funded Trade Finance for Mehta Auto Parts',
    description: 'Client imports raw materials quarterly. Currently uses competitor for trade finance. Propose bundled FTF + BG for supply chain efficiency.',
    status: 'approved',
    createdBy: 'RM – Anita Sharma',
    createdAt: '2026-02-20',
    estimatedRevenueImpact: 2.1,
    estimatedNIIImpact: 1.4,
    reviewNotes: 'Approved. FTF limit of ₹4Cr sanctioned. Documentation pending.',
  },

  // --- Limit Enhancement (3) ---
  {
    id: 'prop-007',
    type: 'limit-enhancement',
    clientId: 's012',
    clientName: 'Trivedi Electronics',
    productId: 'CC',
    title: 'CC limit enhancement for Trivedi Electronics',
    description: 'Client breached CC limit (₹5.2Cr peak vs ₹4.5Cr limit). Propose limit increase to ₹6.0Cr with additional stock collateral.',
    status: 'submitted',
    createdBy: 'RM – Vikram Singh',
    createdAt: '2026-03-08',
    estimatedRevenueImpact: 0.85,
    estimatedNIIImpact: 0.52,
    reviewNotes: 'Collateral valuation report awaited. Credit risk review in progress.',
  },
  {
    id: 'prop-008',
    type: 'limit-enhancement',
    clientId: 's019',
    clientName: 'Nair Retail Chain',
    productId: 'CC',
    title: 'Festival season CC enhancement for Nair Retail Chain',
    description: 'Temporary CC limit enhancement from ₹12Cr to ₹16Cr for Oct-Nov festival season inventory build-up. Auto-revert post-December.',
    status: 'approved',
    createdBy: 'RM – Priya Nair',
    createdAt: '2026-03-01',
    estimatedRevenueImpact: 1.8,
    estimatedNIIImpact: 1.1,
    reviewNotes: 'Approved for seasonal facility. Good track record — A-rated, 11-year relationship.',
  },
  {
    id: 'prop-009',
    type: 'limit-enhancement',
    clientId: 's015',
    clientName: 'Rao Trading House',
    productId: 'LC',
    title: 'LC limit increase for Rao Trading — trade season',
    description: 'Propose LC limit increase from ₹10Cr to ₹14Cr for Sep-Nov trade season. Client has strong BG and FX relationship.',
    status: 'draft',
    createdBy: 'RM – Deepak Rao',
    createdAt: '2026-03-15',
    estimatedRevenueImpact: 0.6,
    estimatedNIIImpact: 0.42,
  },
];

// --------------- Helpers ---------------

export function getProposalsByStatus(status: ProposalStatus): Proposal[] {
  return PROPOSALS.filter((p) => p.status === status);
}

export function getProposalsForClient(clientId: string): Proposal[] {
  return PROPOSALS.filter((p) => p.clientId === clientId);
}
