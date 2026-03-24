// ==========================================
// ValueMap Prism - Pricing History
// MCLR, Repo Rate, Client Spreads
// ==========================================

import type { PricingData, MCLRHistory, ProductCode } from '@/types';
import { CUSTOMERS } from './customers';

// --------------- MCLR History (Quarterly Apr 2023 - Mar 2026) ---------------
// 12 quarterly snapshots

export const MCLR_HISTORY: MCLRHistory[] = [
  { date: '2023-04-01', overnight: 7.90, oneMonth: 8.00, threeMonth: 8.10, sixMonth: 8.25, oneYear: 8.40 },
  { date: '2023-07-01', overnight: 7.95, oneMonth: 8.05, threeMonth: 8.15, sixMonth: 8.30, oneYear: 8.45 },
  { date: '2023-10-01', overnight: 8.00, oneMonth: 8.10, threeMonth: 8.20, sixMonth: 8.35, oneYear: 8.50 },
  { date: '2024-01-01', overnight: 8.05, oneMonth: 8.15, threeMonth: 8.25, sixMonth: 8.40, oneYear: 8.55 },
  { date: '2024-04-01', overnight: 8.00, oneMonth: 8.10, threeMonth: 8.20, sixMonth: 8.35, oneYear: 8.50 },
  { date: '2024-07-01', overnight: 7.95, oneMonth: 8.05, threeMonth: 8.15, sixMonth: 8.30, oneYear: 8.45 },
  { date: '2024-10-01', overnight: 7.90, oneMonth: 8.00, threeMonth: 8.10, sixMonth: 8.25, oneYear: 8.40 },
  { date: '2025-01-01', overnight: 7.85, oneMonth: 7.95, threeMonth: 8.05, sixMonth: 8.20, oneYear: 8.35 },
  { date: '2025-04-01', overnight: 7.80, oneMonth: 7.90, threeMonth: 8.00, sixMonth: 8.15, oneYear: 8.30 },
  { date: '2025-07-01', overnight: 7.85, oneMonth: 7.95, threeMonth: 8.05, sixMonth: 8.20, oneYear: 8.35 },
  { date: '2025-10-01', overnight: 7.90, oneMonth: 8.00, threeMonth: 8.10, sixMonth: 8.25, oneYear: 8.40 },
  { date: '2026-01-01', overnight: 7.85, oneMonth: 7.95, threeMonth: 8.05, sixMonth: 8.20, oneYear: 8.35 },
];

// --------------- Repo Rate History ---------------

export const REPO_RATE_HISTORY: { date: string; rate: number }[] = [
  { date: '2023-04-01', rate: 6.50 },
  { date: '2023-06-08', rate: 6.50 },  // RBI hold
  { date: '2023-08-10', rate: 6.50 },  // RBI hold
  { date: '2023-10-06', rate: 6.50 },  // RBI hold
  { date: '2023-12-08', rate: 6.50 },  // RBI hold
  { date: '2024-02-08', rate: 6.50 },  // RBI hold
  { date: '2024-04-05', rate: 6.50 },  // RBI hold
  { date: '2024-06-07', rate: 6.50 },  // RBI hold
  { date: '2024-08-08', rate: 6.50 },  // RBI hold
  { date: '2024-10-09', rate: 6.50 },  // RBI hold
  { date: '2024-12-06', rate: 6.50 },  // RBI hold
  { date: '2025-02-07', rate: 6.25 },  // RBI cut 25 bps
  { date: '2025-04-09', rate: 6.00 },  // RBI cut 25 bps
  { date: '2025-06-06', rate: 6.00 },  // RBI hold
  { date: '2025-08-08', rate: 5.75 },  // RBI cut 25 bps
  { date: '2025-10-08', rate: 5.75 },  // RBI hold
  { date: '2025-12-05', rate: 5.75 },  // RBI hold
  { date: '2026-02-06', rate: 5.50 },  // RBI cut 25 bps
];

// --------------- Client Spread Distribution ---------------
// For each customer's entitled products (TL, CC, OD), compute spread over 1-year MCLR

function buildClientSpreads(): PricingData['clientSpreads'] {
  const currentMCLR1Y = 8.35; // Latest 1-year MCLR
  const entitledProducts: ProductCode[] = ['TL', 'CC', 'OD'];
  const spreads: PricingData['clientSpreads'] = [];

  for (const customer of CUSTOMERS) {
    for (const pid of customer.products) {
      if (!entitledProducts.includes(pid)) continue;
      const holding = customer.productHoldings.find((h) => h.productId === pid);
      if (!holding) continue;

      const effectiveRate = holding.rate;
      const spread = Math.round((effectiveRate - currentMCLR1Y) * 100) / 100;

      spreads.push({
        clientId: customer.id,
        clientName: customer.name,
        productId: pid,
        spread,
        benchmark: currentMCLR1Y,
        effectiveRate,
      });
    }
  }

  return spreads;
}

// --------------- Export ---------------

export const PRICING_DATA: PricingData = {
  mclrHistory: MCLR_HISTORY,
  repoRate: REPO_RATE_HISTORY,
  clientSpreads: buildClientSpreads(),
};
