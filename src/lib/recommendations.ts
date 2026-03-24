// ==========================================
// Recommendation generation from domain data
// ==========================================

import type { Customer, AdvisoryAlert, ActionType, Priority } from '@/types';

export interface RecommendationData {
  actionType: ActionType;
  title: string;
  description: string;
  impact?: string;
  priority: Priority;
  clientName?: string;
}

export function generateClientRecommendations(
  customer: Customer,
  alerts: AdvisoryAlert[],
): RecommendationData[] {
  const recs: RecommendationData[] = [];

  // Retention risk
  if (customer.churnProbability > 0.3) {
    recs.push({
      actionType: 'retain',
      title: `Retention risk: ${customer.name}`,
      description: `Churn probability at ${(customer.churnProbability * 100).toFixed(0)}%. ${customer.smaStatus !== 'regular' ? 'SMA status flagged.' : 'Review engagement and pricing.'}`,
      impact: `Protect ₹${customer.totalRevenue.toFixed(1)}M revenue`,
      priority: customer.churnProbability > 0.5 ? 'high' : 'medium',
      clientName: customer.name,
    });
  }

  // SMA escalation
  if (customer.smaStatus === 'sma-1' || customer.smaStatus === 'sma-2') {
    recs.push({
      actionType: 'escalate',
      title: `${customer.smaStatus.toUpperCase()} escalation: ${customer.name}`,
      description: `Account flagged ${customer.smaStatus.toUpperCase()}. Immediate review required to prevent further deterioration.`,
      priority: 'high',
      clientName: customer.name,
    });
  }

  // Repricing opportunity
  if (customer.nim < 3.5 && customer.priceSensitivity !== 'highly-sensitive') {
    recs.push({
      actionType: 'reprice',
      title: `Margin improvement: ${customer.name}`,
      description: `NIM at ${customer.nim.toFixed(2)}% — below segment threshold. Client is ${customer.priceSensitivity}, repricing feasible.`,
      impact: `+${((3.5 - customer.nim) * 10).toFixed(0)}bps NIM uplift potential`,
      priority: customer.nim < 3.0 ? 'high' : 'medium',
      clientName: customer.name,
    });
  }

  // Wallet consolidation
  if (customer.ecosystem && customer.ecosystem.walletSharePct < 50) {
    recs.push({
      actionType: 'cross-sell',
      title: `Wallet consolidation: ${customer.name}`,
      description: `Wallet share at ${customer.ecosystem.walletSharePct.toFixed(0)}% — ₹${(customer.ecosystem.consolidationOpportunity).toFixed(1)}Cr at competitors.`,
      impact: `₹${customer.ecosystem.consolidationOpportunity.toFixed(1)}Cr deposit opportunity`,
      priority: customer.ecosystem.walletSharePct < 35 ? 'high' : 'medium',
      clientName: customer.name,
    });
  }

  // Alert-driven recommendations
  for (const alert of alerts) {
    if (alert.type === 'seasonal-opportunity') {
      recs.push({
        actionType: 'cross-sell',
        title: alert.title,
        description: alert.description.slice(0, 120) + '...',
        impact: alert.suggestedAction.slice(0, 60),
        priority: alert.severity === 'high' ? 'high' : 'medium',
        clientName: alert.clientName,
      });
    }
  }

  return recs;
}
