'use client';

import { Suspense, useState, useMemo } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SectionHeader } from '@/components/layout/section-header';
import { ContextBar } from '@/components/layout/context-bar';
import { PAGE_CONTEXT } from '@/config/context-questions';
import { getSeverityBadgeVariant } from '@/lib/badge-helpers';
import { ADVISORY_ALERTS } from '@/data/alerts';
import type { AlertType, AlertSeverity } from '@/types';

const SEVERITY_ORDER: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };

const SEVERITY_CARD_BORDER: Record<AlertSeverity, string> = {
  critical: 'border-l-4 border-l-red-600',
  high: 'border-l-4 border-l-red-400',
  medium: 'border-l-4 border-l-amber-400',
  low: 'border-l-4 border-l-blue-400',
};

const ALERT_TYPE_CONFIG: Record<AlertType, { label: string; icon: string }> = {
  'retention-risk': { label: 'Retention Risk', icon: '⚠' },
  'seasonal-opportunity': { label: 'Seasonal Opportunity', icon: '📅' },
  'cross-sell': { label: 'Cross-Sell', icon: '🔗' },
  'sma-early-warning': { label: 'SMA Early Warning', icon: '🚨' },
  'threshold-breach': { label: 'Threshold Breach', icon: '📊' },
  'commitment-breach': { label: 'Commitment Breach', icon: '📋' },
};

const AI_EXPLANATIONS: Record<string, string> = {
  'alert-001': 'The model detects a 38% deviation from the expected seasonal Cash Credit utilisation for Bharat Seeds & Grains. Given their "Harvest Depositor" archetype, monsoon-season drawdowns should be at their peak. The sustained drop over 3 months suggests either a structural shift in working capital needs or migration of operating account to a competitor. The client\'s high price sensitivity (score: 0.28) increases attrition risk. Recommended action: proactive engagement within 5 business days.',
  'alert-002': 'Vishwa Building Materials shows a declining OD utilisation pattern inconsistent with their Q4 Capex Spender profile. Normally, March-quarter utilisation peaks for capex disbursements. The 35% decline suggests capital expenditure may be financed through an alternative facility. Cross-referencing with open banking data shows an active HDFC Bank relationship. Priority: prevent further wallet erosion.',
  'alert-003': 'Post-Diwali CC drawdown recovery for Verma Fashion Retail is 32% below the expected seasonal pattern for Festival Retailer archetypes. This could indicate weaker-than-expected festive sales or a shift in inventory financing strategy. Risk level is moderate given the client\'s overall healthy financial profile.',
  'alert-004': 'Seasonal analysis of Ganesh Textiles projects a 22% revenue uplift window in Oct-Dec. AIS data confirms significant deposits at HDFC Bank (wallet share only 28%). The convergence of seasonal peak and wallet gap creates a time-limited consolidation opportunity. The model recommends TD product push with preferential rates.',
  'alert-005': 'Mehta Auto Parts exhibits strong Q4 capex seasonality (index: 1.27). With a partnership bank balance of approx. 6.1 Cr at Kotak, there is an opportunity to capture capex financing that currently flows to competitors. The client\'s moderate price sensitivity suggests rate-matching alone may be sufficient to shift wallet.',
  'alert-006': 'Singh FMCG Distributors\' festival season build-up pattern is predictable and well-established. The 30% CC drawdown increase is a routine seasonal event. However, proactive limit management can improve client experience and capture incremental interest income during the peak.',
  'alert-007': 'AIS data reveals a wallet share imbalance at Ganesh Textiles with 72% of deposits held at competitor banks (primarily HDFC). For a Gold-tier client with a 10-year relationship, this represents an unusual degree of wallet fragmentation. The consolidation opportunity is estimated at 8.5 Cr, making this one of the highest-value wallet capture targets in the portfolio.',
  'alert-008': 'Sunrise Infrastructure\'s 58% wallet share is below the target for a platinum-tier client with an 11-year relationship. The 9 Cr at HDFC Bank (CASA) suggests the client maintains a significant operating account elsewhere. A linked CA-TD proposition with relationship pricing could accelerate deposit migration.',
  'alert-009': 'Rathi Steel Works, as the highest-revenue client in the portfolio, holds 13 Cr at competitors despite 6 active products. The gap between product penetration (60%) and wallet share (66%) suggests pricing or convenience factors are driving deposits elsewhere. An executive-level relationship review is warranted.',
  'alert-010': 'SMA-0 classification for Sunrise Infrastructure\'s Term Loan signals early stress. The infrastructure sector is experiencing receivables delays from government contracts. With BBB+ rating under review, the 18-day overdue status requires immediate RM engagement to assess cash flow adequacy and prevent SMA-1 migration within 30 days.',
  'alert-011': 'Trivedi Electronics\' CC peak utilisation breach (115.6% of sanctioned limit) indicates either rapid business growth or working capital strain. The irregular drawdown pattern suggests the latter. If business-driven, a limit enhancement (currently under proposal) would be appropriate. If stress-driven, enhanced monitoring is needed.',
  'alert-012': 'Agarwal Food & Beverage\'s NIM at 2.95% has breached the segment floor of 3.10%. The high transaction volume with low margin profile is typical of payments-heavy clients. Repricing the transaction banking fee structure or introducing minimum balance requirements could restore NIM to target levels.',
};

function ActionCentreContent() {
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [expandedAI, setExpandedAI] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    let list = [...ADVISORY_ALERTS];
    if (typeFilter !== 'all') list = list.filter((a) => a.type === typeFilter);
    if (severityFilter !== 'all') list = list.filter((a) => a.severity === severityFilter);
    return list.sort((a, b) => (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9));
  }, [typeFilter, severityFilter]);

  // Group by type
  const groupedByType = useMemo(() => {
    const groups: Record<string, typeof filtered> = {};
    filtered.forEach((a) => {
      if (!groups[a.type]) groups[a.type] = [];
      groups[a.type].push(a);
    });
    return groups;
  }, [filtered]);

  // Summary counts
  const severityCounts = useMemo(() => {
    const counts: Record<AlertSeverity, number> = { critical: 0, high: 0, medium: 0, low: 0 };
    ADVISORY_ALERTS.forEach((a) => { counts[a.severity]++; });
    return counts;
  }, []);

  const toggleAI = (id: string) => {
    setExpandedAI((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const alertTypes: AlertType[] = ['retention-risk', 'seasonal-opportunity', 'cross-sell', 'sma-early-warning', 'threshold-breach', 'commitment-breach'];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Action Centre</h2>
        <p className="text-muted-foreground">Advisory alerts organized by severity and type</p>
      </div>

      <ContextBar question={PAGE_CONTEXT['/dashboard/relationship-manager/action-centre'].question} />

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-red-600">
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-red-600">{severityCounts.critical}</div>
            <p className="text-sm text-muted-foreground mt-1">Critical</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-red-400">
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-red-500">{severityCounts.high}</div>
            <p className="text-sm text-muted-foreground mt-1">High</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-amber-400">
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-amber-600">{severityCounts.medium}</div>
            <p className="text-sm text-muted-foreground mt-1">Medium</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-400">
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-blue-600">{severityCounts.low}</div>
            <p className="text-sm text-muted-foreground mt-1">Low</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4">
            <div className="w-56">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger><SelectValue placeholder="Alert Type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {alertTypes.map((t) => (
                    <SelectItem key={t} value={t}>{ALERT_TYPE_CONFIG[t].label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-44">
              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger><SelectValue placeholder="Severity" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <p className="text-sm text-muted-foreground self-center ml-auto">
              {filtered.length} alert{filtered.length !== 1 ? 's' : ''} shown
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Grouped Alert List */}
      {Object.entries(groupedByType).map(([type, alerts]) => (
        <div key={type}>
          <SectionHeader
            title={ALERT_TYPE_CONFIG[type as AlertType]?.label ?? type}
            description={`${alerts.length} alert${alerts.length !== 1 ? 's' : ''}`}
          />
          <div className="space-y-3 mt-4">
            {alerts.map((alert) => (
              <Card key={alert.id} className={SEVERITY_CARD_BORDER[alert.severity]}>
                <CardContent className="pt-5 pb-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="text-lg mt-0.5">{ALERT_TYPE_CONFIG[alert.type as AlertType]?.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={getSeverityBadgeVariant(alert.severity)}>
                          {alert.severity}
                        </Badge>
                        {alert.clientName && (
                          <Link
                            href={`/dashboard/relationship-manager/client-360?client=${alert.clientId}`}
                            className="text-sm font-semibold text-primary hover:underline"
                          >
                            {alert.clientName}
                          </Link>
                        )}
                        <span className="text-xs text-muted-foreground ml-auto">{alert.createdAt}</span>
                      </div>
                      <h4 className="text-sm font-medium mt-2">{alert.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{alert.description}</p>

                      {/* Metric details */}
                      {alert.metric && (
                        <div className="flex gap-4 mt-2 text-xs">
                          <span className="text-muted-foreground">
                            {alert.metric}: <span className="font-medium text-foreground">{alert.actual}</span>
                          </span>
                          <span className="text-muted-foreground">
                            Threshold: <span className="font-medium text-foreground">{alert.threshold}</span>
                          </span>
                        </div>
                      )}

                      {/* Suggested Action */}
                      <div className="mt-3 p-2.5 rounded-md bg-teal-500/5 border border-teal-500/15">
                        <p className="text-xs font-semibold text-teal-700 dark:text-teal-400 mb-1">Suggested Action</p>
                        <p className="text-sm text-foreground/80">{alert.suggestedAction}</p>
                      </div>

                      {/* AI Explanation */}
                      <div className="mt-2">
                        <button
                          onClick={() => toggleAI(alert.id)}
                          className="text-xs text-primary hover:underline cursor-pointer"
                        >
                          {expandedAI.has(alert.id) ? 'Hide' : 'Show'} AI Explanation
                        </button>
                        {expandedAI.has(alert.id) && (
                          <div className="mt-2 p-3 rounded-md bg-slate-500/5 border border-slate-500/15 text-sm text-foreground/80 leading-relaxed">
                            {AI_EXPLANATIONS[alert.id] ?? `The AI model identified this alert based on pattern analysis of ${alert.clientName ?? 'the client'}'s historical data, seasonal behaviour, and peer comparison. The deviation from expected patterns exceeds the configured threshold, triggering this advisory notification for RM review.`}
                            <p className="text-[10px] text-muted-foreground mt-2 italic">
                              AI-generated explanation for POC demonstration purposes
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ActionCentrePage() {
  return (
    <Suspense fallback={<div className="p-8 text-muted-foreground">Loading action centre...</div>}>
      <ActionCentreContent />
    </Suspense>
  );
}
