'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { KPICard } from '@/components/charts/kpi-card';
import { SectionHeader } from '@/components/layout/section-header';
import { getCustomer } from '@/data/customers';
import { SHAP_DRIVERS, REVENUE_FORECASTS, CHURN_PREDICTIONS } from '@/data/ml-results';
import { getPatternForArchetype } from '@/data/seasonal';
import { getAlertsForClient } from '@/data/alerts';
import { getProposalsForClient } from '@/data/proposals';
import { formatCurrency, formatPercent } from '@/lib/formatters';
import { CHART_COLORS } from '@/lib/chart-theme';
import { ContextBar } from '@/components/layout/context-bar';
import { PAGE_CONTEXT } from '@/config/context-questions';
import { InsightCaption } from '@/components/charts/insight-caption';
import { RecommendationCard } from '@/components/ui/recommendation-card';
import { getArchetypeBadgeVariant, getRiskBadgeVariant } from '@/lib/badge-helpers';
import { ARCHETYPE_LABELS } from '@/types';
import type { SeasonalArchetype } from '@/types';
import type { ActionType, Priority } from '@/types';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

const TIER_COLORS: Record<string, string> = {
  platinum: 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200',
  gold: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
  silver: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200',
  standard: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
};

function Client360Content() {
  const searchParams = useSearchParams();
  const clientId = searchParams.get('client') || 's001';
  const customer = getCustomer(clientId);

  if (!customer) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-bold">Client not found</h2>
        <p className="text-muted-foreground mt-2">Client ID &quot;{clientId}&quot; does not exist.</p>
        <Link href="/dashboard/relationship-manager/portfolio" className="text-primary hover:underline mt-4 inline-block">
          Back to Portfolio
        </Link>
      </div>
    );
  }

  const pattern = getPatternForArchetype(customer.archetype);
  const shapData = SHAP_DRIVERS.find((s) => s.clientId === clientId);
  const churnPred = CHURN_PREDICTIONS.find((p) => p.clientId === clientId);
  const clientAlerts = getAlertsForClient(clientId);
  const clientProposals = getProposalsForClient(clientId);

  const relationshipYears = new Date().getFullYear() - customer.relationshipSince;

  // --- Seasonal Pattern Chart (36-month revenue with seasonal overlay) ---
  const months36 = customer.monthlyData.map((m) => m.month);
  const revenueData = customer.monthlyData.map((m) => m.revenue);

  // Build seasonal baseline
  const seasonalBaseline = customer.monthlyData.map((_, i) => {
    const baseAvg = customer.totalRevenue / 12;
    const yearIdx = Math.floor(i / 12);
    const monthIdx = i % 12;
    const growth = 1 + 0.06 * yearIdx;
    const seasonal = pattern?.monthlyIndices[monthIdx] ?? 1.0;
    return Math.round(baseAvg * growth * seasonal * 100) / 100;
  });

  const seasonalOption: EChartsOption = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['Actual Revenue', 'Seasonal Baseline'], bottom: 0 },
    grid: { top: 20, right: 30, bottom: 40, left: 60 },
    xAxis: { type: 'category', data: months36, axisLabel: { rotate: 45, interval: 2, fontSize: 10 } },
    yAxis: { type: 'value', name: 'Revenue (M)', axisLabel: { formatter: '{value}' } },
    series: [
      {
        name: 'Actual Revenue',
        type: 'line',
        smooth: true,
        data: revenueData,
        lineStyle: { color: CHART_COLORS.revenue.base, width: 2 },
        itemStyle: { color: CHART_COLORS.revenue.base },
        areaStyle: {
          color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: CHART_COLORS.revenue.base + '25' }, { offset: 1, color: CHART_COLORS.revenue.base + '05' }] },
        },
      },
      {
        name: 'Seasonal Baseline',
        type: 'line',
        smooth: true,
        data: seasonalBaseline,
        lineStyle: { color: CHART_COLORS.amber.base, width: 1.5, type: 'dashed' },
        itemStyle: { color: CHART_COLORS.amber.base },
      },
    ],
  };

  // --- 6-month Forecast ---
  const forecasts = REVENUE_FORECASTS[0]?.forecasts ?? [];
  const lastActualRevenue = revenueData.slice(-1)[0] ?? 4;
  const forecastMonths = forecasts.length > 0
    ? forecasts.map((f) => f.month)
    : ['Apr 2026', 'May 2026', 'Jun 2026', 'Jul 2026', 'Aug 2026', 'Sep 2026'];
  const forecastValues = forecasts.length > 0
    ? forecasts.map((f) => Math.round(f.forecast * (customer.totalRevenue / 180) * 100) / 100)
    : forecastMonths.map((_, i) => Math.round((lastActualRevenue * (1 + 0.005 * i) + (Math.random() - 0.5) * 0.3) * 100) / 100);
  const lowerBound = forecasts.length > 0
    ? forecasts.map((f) => Math.round(f.lowerBound * (customer.totalRevenue / 180) * 100) / 100)
    : forecastValues.map((v) => Math.round(v * 0.9 * 100) / 100);
  const upperBound = forecasts.length > 0
    ? forecasts.map((f) => Math.round(f.upperBound * (customer.totalRevenue / 180) * 100) / 100)
    : forecastValues.map((v) => Math.round(v * 1.1 * 100) / 100);

  // Bridge: last 3 actual months + 6 forecast months
  const bridgeMonths = [...customer.monthlyData.slice(-3).map((m) => m.month), ...forecastMonths];
  const bridgeActual = [...customer.monthlyData.slice(-3).map((m) => m.revenue), ...new Array(6).fill(null)];
  const bridgeForecast = [...new Array(2).fill(null), customer.monthlyData.slice(-1)[0]?.revenue ?? null, ...forecastValues];
  const bridgeLower = [...new Array(3).fill(null), ...lowerBound];
  const bridgeUpper = [...new Array(3).fill(null), ...upperBound];

  const forecastOption: EChartsOption = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['Actual', 'Forecast', 'Confidence Band'], bottom: 0 },
    grid: { top: 20, right: 30, bottom: 40, left: 60 },
    xAxis: { type: 'category', data: bridgeMonths },
    yAxis: { type: 'value', name: 'Revenue (M)' },
    series: [
      {
        name: 'Confidence Band',
        type: 'line',
        data: bridgeUpper,
        lineStyle: { opacity: 0 },
        areaStyle: { opacity: 0 },
        stack: 'confidence',
        symbol: 'none',
      },
      {
        name: 'Confidence Band',
        type: 'line',
        data: bridgeLower,
        lineStyle: { opacity: 0 },
        areaStyle: { color: CHART_COLORS.blue.base + '20', opacity: 1 },
        stack: 'confidence',
        symbol: 'none',
      },
      {
        name: 'Actual',
        type: 'line',
        data: bridgeActual,
        lineStyle: { color: CHART_COLORS.revenue.base, width: 2 },
        itemStyle: { color: CHART_COLORS.revenue.base },
      },
      {
        name: 'Forecast',
        type: 'line',
        data: bridgeForecast,
        lineStyle: { color: CHART_COLORS.teal.base, width: 2, type: 'dashed' },
        itemStyle: { color: CHART_COLORS.teal.base },
      },
    ],
  };

  // --- SHAP Chart ---
  const shapOption: EChartsOption | null = shapData ? {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { top: 10, right: 30, bottom: 10, left: 150, containLabel: false },
    xAxis: { type: 'value', name: 'Impact (M)' },
    yAxis: {
      type: 'category',
      data: shapData.drivers.map((d) => d.feature).reverse(),
      axisLabel: { fontSize: 11 },
    },
    series: [{
      type: 'bar',
      data: shapData.drivers.map((d) => ({
        value: d.value,
        itemStyle: { color: d.direction === 'positive' ? CHART_COLORS.positive.base : CHART_COLORS.negative.base },
      })).reverse(),
      barWidth: 16,
      label: { show: true, position: 'right', fontSize: 10 },
    }],
  } : null;

  // --- Wallet Share Donut ---
  const walletOption: EChartsOption | null = customer.ecosystem ? {
    tooltip: { trigger: 'item' },
    series: [{
      type: 'pie',
      radius: ['45%', '70%'],
      center: ['50%', '50%'],
      data: [
        { value: customer.ecosystem.internalBalance, name: 'Our Bank', itemStyle: { color: CHART_COLORS.teal.base } },
        { value: customer.ecosystem.partnerBalance, name: 'Competitors', itemStyle: { color: CHART_COLORS.rose.base } },
      ],
      label: { formatter: '{b}\n{d}%', fontSize: 11 },
      emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.3)' } },
    }],
  } : null;

  // --- AI Briefing ---
  const briefing = generateBriefing(customer, churnPred, clientAlerts.length, clientProposals.length);

  // Revenue sparkline (last 12 months)
  const revSparkline = customer.monthlyData.slice(-12).map((m) => m.revenue);
  const nimSparkline = customer.monthlyData.slice(-12).map((m) => m.nim);

  const walletSharePct = customer.ecosystem?.walletSharePct;

  return (
    <div className="space-y-8">
      {/* Client Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight">{customer.name}</h2>
            <Badge variant="outline" className={TIER_COLORS[customer.tier]}>
              {customer.tier.charAt(0).toUpperCase() + customer.tier.slice(1)}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span className="text-sm text-muted-foreground">{customer.industry}</span>
            <span className="text-muted-foreground/40">|</span>
            <Badge variant={getArchetypeBadgeVariant(customer.archetype)}>
              {ARCHETYPE_LABELS[customer.archetype]}
            </Badge>
            <span className="text-muted-foreground/40">|</span>
            <Badge variant={getRiskBadgeVariant(customer.riskBand)}>
              {customer.riskBand}
            </Badge>
            <span className="text-muted-foreground/40">|</span>
            <span className="text-sm text-muted-foreground">{relationshipYears} year relationship</span>
          </div>
        </div>
        <Link
          href="/dashboard/relationship-manager/portfolio"
          className="text-sm text-primary hover:underline"
        >
          &larr; Back to Portfolio
        </Link>
      </div>

      <ContextBar question={PAGE_CONTEXT['/dashboard/relationship-manager/client-360'].question} />

      {/* KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <KPICard title="Revenue" value={formatCurrency(customer.totalRevenue, true)} sparklineData={revSparkline} trend="up" trendPositive index={0} />
        <KPICard title="Net Income" value={formatCurrency(customer.netIncome, true)} trend="up" trendPositive index={1} />
        <KPICard title="RAROC" value={formatPercent(customer.raroc)} trend={customer.raroc > 14 ? 'up' : 'flat'} trendPositive={customer.raroc > 12} index={2} />
        <KPICard title="NIM" value={formatPercent(customer.nim)} sparklineData={nimSparkline} trend="up" trendPositive index={3} />
        {walletSharePct !== undefined && (
          <KPICard
            title="Wallet Share"
            value={formatPercent(walletSharePct)}
            trend={walletSharePct >= 50 ? 'up' : 'down'}
            trendPositive={walletSharePct >= 50}
            status={walletSharePct >= 60 ? 'good' : walletSharePct >= 40 ? 'warning' : 'danger'}
            index={4}
          />
        )}
      </div>

      {/* Product Holdings */}
      <SectionHeader title="Product Holdings" description={`${customer.products.length} active products`} />
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Volume (Cr)</TableHead>
                  <TableHead className="text-right">Rate %</TableHead>
                  <TableHead className="text-right">Spread %</TableHead>
                  <TableHead className="text-right">Revenue (M)</TableHead>
                  <TableHead className="text-right">Net Income (M)</TableHead>
                  <TableHead className="text-right">Commitment (Cr)</TableHead>
                  <TableHead className="text-right">Actual (Cr)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customer.productHoldings.map((h) => (
                  <TableRow key={h.productId}>
                    <TableCell className="font-medium">{h.productName}</TableCell>
                    <TableCell className="text-right tabular-nums">{h.volume.toFixed(2)}</TableCell>
                    <TableCell className="text-right tabular-nums">{h.rate.toFixed(2)}%</TableCell>
                    <TableCell className="text-right tabular-nums">{h.spread.toFixed(2)}%</TableCell>
                    <TableCell className="text-right tabular-nums">{formatCurrency(h.revenue)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatCurrency(h.netIncome)}</TableCell>
                    <TableCell className="text-right tabular-nums">{h.commitmentAmount.toFixed(2)}</TableCell>
                    <TableCell className="text-right tabular-nums">{h.actualAmount.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Seasonal Pattern */}
        <div>
          <SectionHeader title="Seasonal Revenue Pattern" description="36-month actual vs seasonal baseline" />
          <Card className="mt-4">
            <CardContent className="pt-6">
              <ReactECharts option={seasonalOption} style={{ height: 300 }} notMerge lazyUpdate />
              <InsightCaption
                text={`${customer.name} follows a "${ARCHETYPE_LABELS[customer.archetype]}" pattern. Deviations from the seasonal baseline may signal wallet migration or structural shifts.`}
                icon="trend"
              />
            </CardContent>
          </Card>
        </div>

        {/* 6-Month Forecast */}
        <div>
          <SectionHeader title="6-Month Revenue Forecast" description="ML forecast with 90% confidence interval" />
          <Card className="mt-4">
            <CardContent className="pt-6">
              <ReactECharts option={forecastOption} style={{ height: 300 }} notMerge lazyUpdate />
              <InsightCaption
                text="ML forecast with 90% confidence band. Narrower bands indicate higher model certainty for this client's revenue trajectory."
                icon="info"
              />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* SHAP Drivers */}
      {shapOption && (
        <>
          <SectionHeader title="SHAP Profitability Drivers" description="ML-derived feature attribution for this client" />
          <Card>
            <CardContent className="pt-6">
              <ReactECharts option={shapOption} style={{ height: 250 }} notMerge lazyUpdate />
            </CardContent>
          </Card>
        </>
      )}

      {/* Open Banking / Ecosystem Section */}
      {customer.ecosystem && (
        <>
          <SectionHeader title="Open Banking / Wallet Share" description="Account Information Service (AIS) data" />

          {/* Consent Warning */}
          {(customer.ecosystem.consentStatus === 'revoked' || customer.ecosystem.consentStatus === 'expired') && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-5 py-3">
              <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
                AIS Consent {customer.ecosystem.consentStatus === 'revoked' ? 'Revoked' : 'Expired'}
                {customer.ecosystem.consentRevokedDate && ` on ${customer.ecosystem.consentRevokedDate}`}
                {customer.ecosystem.consentStatus === 'expired' && customer.ecosystem.consentExpiryDate && ` on ${customer.ecosystem.consentExpiryDate}`}
                . Partner bank data may be stale. Request consent renewal.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Partner Bank Accounts */}
            <Card>
              <CardHeader><CardTitle className="text-base">Partner Bank Accounts</CardTitle></CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Bank</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead className="text-right">Balance (Cr)</TableHead>
                        <TableHead className="text-right">Avg Bal (Cr)</TableHead>
                        <TableHead>Last Synced</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {customer.ecosystem.partnerAccounts.map((pa) => (
                        <TableRow key={pa.id}>
                          <TableCell className="font-medium">{pa.partnerBank}</TableCell>
                          <TableCell className="uppercase text-xs">{pa.accountType}</TableCell>
                          <TableCell className="text-right tabular-nums">{pa.balance.toFixed(2)}</TableCell>
                          <TableCell className="text-right tabular-nums">{pa.avgBalance.toFixed(2)}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{pa.lastSynced}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* Wallet Donut + Consent */}
            <div className="space-y-4">
              <Card>
                <CardHeader><CardTitle className="text-base">Wallet Share</CardTitle></CardHeader>
                <CardContent>
                  {walletOption && <ReactECharts option={walletOption} style={{ height: 220 }} notMerge lazyUpdate />}
                  <div className="flex justify-between text-sm mt-2">
                    <span>Internal: {formatCurrency(customer.ecosystem.internalBalance, true)} Cr</span>
                    <span>Partners: {formatCurrency(customer.ecosystem.partnerBalance, true)} Cr</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle className="text-base">Consent Status</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-muted-foreground">Status</span>
                      <div className="mt-1">
                        <Badge variant={customer.ecosystem.consentStatus === 'granted' ? 'default' : 'destructive'}>
                          {customer.ecosystem.consentStatus.toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                    {customer.ecosystem.consentGrantedDate && (
                      <div>
                        <span className="text-muted-foreground">Granted</span>
                        <div className="mt-1 font-medium">{customer.ecosystem.consentGrantedDate}</div>
                      </div>
                    )}
                    {customer.ecosystem.consentExpiryDate && (
                      <div>
                        <span className="text-muted-foreground">Expiry</span>
                        <div className="mt-1 font-medium">{customer.ecosystem.consentExpiryDate}</div>
                      </div>
                    )}
                    <div>
                      <span className="text-muted-foreground">Consolidation Opp.</span>
                      <div className="mt-1 font-bold text-primary">{formatCurrency(customer.ecosystem.consolidationOpportunity, true)} Cr</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}

      {/* AI-Generated Client Briefing */}
      <SectionHeader title="AI-Generated Client Briefing" />
      <Card className="border-teal-500/20 bg-gradient-to-br from-teal-500/5 to-transparent">
        <CardContent className="pt-6 space-y-4">
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-2">Client Profile Summary</h4>
            <p className="text-sm text-foreground/80 leading-relaxed">{briefing.summary}</p>
          </div>
          <Separator />
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-2">Key Observations</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-foreground/80">
              {briefing.observations.map((obs, i) => <li key={i}>{obs}</li>)}
            </ul>
          </div>
          <Separator />
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-2">Recommended Actions</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {briefing.actions.map((act, i) => {
                const actionType: ActionType = act.toLowerCase().includes('wallet') || act.toLowerCase().includes('consolidat') ? 'cross-sell'
                  : act.toLowerCase().includes('cross-sell') || act.toLowerCase().includes('explore') ? 'cross-sell'
                  : act.toLowerCase().includes('repric') || act.toLowerCase().includes('pricing') || act.toLowerCase().includes('fee') ? 'reprice'
                  : act.toLowerCase().includes('alert') || act.toLowerCase().includes('action centre') ? 'escalate'
                  : act.toLowerCase().includes('retention') || act.toLowerCase().includes('deepen') ? 'retain'
                  : 'monitor';
                const priority: Priority = i === 0 ? 'high' : i === 1 ? 'medium' : 'low';
                return (
                  <RecommendationCard
                    key={i}
                    actionType={actionType}
                    title={act.length > 60 ? act.slice(0, 57) + '...' : act}
                    description={act}
                    priority={priority}
                    clientName={customer.name}
                  />
                );
              })}
            </div>
          </div>
          {briefing.riskFlags.length > 0 && (
            <>
              <Separator />
              <div>
                <h4 className="text-sm font-semibold text-rose-600 dark:text-rose-400 mb-2">Risk Flags</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-rose-600/80 dark:text-rose-400/80">
                  {briefing.riskFlags.map((f, i) => <li key={i}>{f}</li>)}
                </ul>
              </div>
            </>
          )}
          <div className="pt-2 border-t border-border/50">
            <p className="text-[11px] text-muted-foreground italic">
              Generated by AI Copilot &bull; This is a mock briefing for POC demonstration
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Generate mock AI briefing based on actual client data
function generateBriefing(
  c: NonNullable<ReturnType<typeof getCustomer>>,
  churn: typeof CHURN_PREDICTIONS[number] | undefined,
  alertCount: number,
  proposalCount: number,
) {
  const years = new Date().getFullYear() - c.relationshipSince;
  const summary = `${c.name} is a ${c.tier}-tier SME client in the ${c.industry} sector with a ${years}-year banking relationship. ` +
    `The client holds ${c.products.length} products generating ${formatCurrency(c.totalRevenue, true)} annual revenue with a RAROC of ${formatPercent(c.raroc)}. ` +
    `Classified as a "${ARCHETYPE_LABELS[c.archetype]}" archetype, the client exhibits ${c.archetype === 'steady-state-operator' ? 'consistent, non-seasonal' : 'distinct seasonal'} cash flow patterns. ` +
    `Price sensitivity is ${c.priceSensitivity.replace('-', ' ')}.`;

  const observations: string[] = [
    `NIM at ${formatPercent(c.nim)} is ${c.nim >= 3.5 ? 'above' : 'below'} the segment average of 3.55%, indicating ${c.nim >= 3.5 ? 'healthy' : 'compressed'} margin positioning.`,
    `Client holds ${c.products.length} of 10 available products (${Math.round(c.products.length / 10 * 100)}% product penetration). ${c.products.length < 5 ? 'Significant cross-sell headroom exists.' : 'Good product depth.'}`,
    c.ecosystem
      ? `Open Banking data shows ${formatPercent(c.ecosystem.walletSharePct)} wallet share. ${c.ecosystem.walletSharePct < 50 ? `Consolidation opportunity of ${formatCurrency(c.ecosystem.consolidationOpportunity, true)} identified at competitor banks.` : 'Wallet position is healthy.'}`
      : 'No AIS/Open Banking consent — wallet share visibility limited to internal data.',
    `Churn probability: ${churn ? formatPercent(churn.probability * 100) : 'not assessed'}. ${churn && churn.riskLevel === 'high' ? 'High priority for retention engagement.' : 'No immediate retention risk.'}`,
  ];

  const actions: string[] = [];
  if (c.ecosystem && c.ecosystem.walletSharePct < 50) {
    actions.push(`Initiate wallet consolidation campaign targeting ${formatCurrency(c.ecosystem.consolidationOpportunity, true)} in competitor deposits.`);
  }
  if (c.products.length < 5) {
    actions.push('Explore trade finance (LC/BG) or treasury (FX) cross-sell based on business profile.');
  }
  if (c.nim < 3.5) {
    actions.push('Review pricing structure — consider fee-based revenue enhancement to improve overall NIM.');
  }
  if (actions.length === 0) {
    actions.push('Continue deepening relationship through annual business review and credit facility renewal.');
    actions.push('Explore digital banking adoption for transaction efficiency and data capture.');
  }
  if (alertCount > 0) {
    actions.push(`Address ${alertCount} active advisory alert(s) in the Action Centre.`);
  }

  const riskFlags: string[] = [];
  if (c.smaStatus !== 'regular') {
    riskFlags.push(`Account classified ${c.smaStatus.toUpperCase()} — active credit monitoring required.`);
  }
  if (churn && churn.probability >= 0.25) {
    riskFlags.push(`High churn probability (${formatPercent(churn.probability * 100)}) — immediate retention intervention recommended.`);
  }
  if (c.ecosystem?.consentStatus === 'revoked') {
    riskFlags.push('AIS consent revoked — limited visibility into competitor banking activity.');
  }
  if (c.ecosystem?.consentStatus === 'expired') {
    riskFlags.push('AIS consent expired — data freshness compromised. Renewal needed.');
  }

  return { summary, observations, actions, riskFlags };
}

export default function Client360Page() {
  return (
    <Suspense fallback={<div className="p-8 text-muted-foreground">Loading client profile...</div>}>
      <Client360Content />
    </Suspense>
  );
}
