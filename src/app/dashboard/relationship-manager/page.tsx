'use client';

import { Suspense, useMemo } from 'react';
import Link from 'next/link';
import { KPICard } from '@/components/charts/kpi-card';
import { SectionHeader } from '@/components/layout/section-header';
import { InsightBanner } from '@/components/layout/insight-banner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CUSTOMERS } from '@/data/customers';
import { ADVISORY_ALERTS } from '@/data/alerts';
import { formatCurrency, formatPercent, formatDelta } from '@/lib/formatters';
import { CHART_COLORS } from '@/lib/chart-theme';
import { ContextBar } from '@/components/layout/context-bar';
import { InsightCaption } from '@/components/charts/insight-caption';
import { PAGE_CONTEXT } from '@/config/context-questions';
import { getSeverityBadgeVariant } from '@/lib/badge-helpers';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

const SEVERITY_ORDER: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
const ALERT_TYPE_LABEL: Record<string, string> = {
  'retention-risk': 'Retention',
  'seasonal-opportunity': 'Seasonal',
  'cross-sell': 'Cross-Sell',
  'sma-early-warning': 'SMA Warning',
  'threshold-breach': 'Threshold',
  'commitment-breach': 'Commitment',
};

function RMDashboardContent() {
  // --- Portfolio KPIs ---
  const totalAUM = useMemo(() => {
    return CUSTOMERS.reduce((sum, c) => {
      return sum + c.productHoldings.reduce((s, h) => s + h.volume, 0);
    }, 0);
  }, []);

  const totalRevenue = useMemo(() => CUSTOMERS.reduce((s, c) => s + c.totalRevenue, 0), []);
  const avgNIM = useMemo(() => CUSTOMERS.reduce((s, c) => s + c.nim, 0) / CUSTOMERS.length, []);
  const avgRAROC = useMemo(() => CUSTOMERS.reduce((s, c) => s + c.raroc, 0) / CUSTOMERS.length, []);

  // Compute previous period from monthlyData (month index 23 = last month of prev year)
  const prevRevenue = useMemo(() => {
    return CUSTOMERS.reduce((s, c) => {
      const prev12 = c.monthlyData.slice(12, 24);
      return s + prev12.reduce((a, m) => a + m.revenue, 0);
    }, 0);
  }, []);

  const revDelta = formatDelta(totalRevenue, prevRevenue);

  // Revenue sparkline (last 12 months aggregated)
  const revenueSparkline = useMemo(() => {
    const monthly = new Array(12).fill(0);
    CUSTOMERS.forEach((c) => {
      c.monthlyData.slice(-12).forEach((m, i) => {
        monthly[i] += m.revenue;
      });
    });
    return monthly;
  }, []);

  const nimSparkline = useMemo(() => {
    return CUSTOMERS[0].monthlyData.slice(-12).map((_, i) => {
      const avg = CUSTOMERS.reduce((s, c) => s + (c.monthlyData.slice(-12)[i]?.nim ?? 0), 0) / CUSTOMERS.length;
      return Math.round(avg * 100) / 100;
    });
  }, []);

  // --- Profit & NIM Trends ---
  const months12 = useMemo(() => CUSTOMERS[0].monthlyData.slice(-12).map((m) => m.month), []);
  const revenueTrend = useMemo(() => {
    return months12.map((_, i) =>
      Math.round(CUSTOMERS.reduce((s, c) => s + (c.monthlyData.slice(-12)[i]?.revenue ?? 0), 0) * 100) / 100
    );
  }, [months12]);
  const nimTrend = useMemo(() => {
    return months12.map((_, i) => {
      const avg = CUSTOMERS.reduce((s, c) => s + (c.monthlyData.slice(-12)[i]?.nim ?? 0), 0) / CUSTOMERS.length;
      return Math.round(avg * 100) / 100;
    });
  }, [months12]);

  const trendOption: EChartsOption = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['Revenue (Portfolio)', 'Avg NIM'], bottom: 0 },
    grid: { top: 20, right: 50, bottom: 40, left: 60 },
    xAxis: { type: 'category', data: months12 },
    yAxis: [
      { type: 'value', name: 'Revenue (M)', axisLabel: { formatter: '{value}' } },
      { type: 'value', name: 'NIM %', axisLabel: { formatter: '{value}%' }, min: 2.5, max: 5 },
    ],
    series: [
      {
        name: 'Revenue (Portfolio)',
        type: 'line',
        smooth: true,
        data: revenueTrend,
        lineStyle: { color: CHART_COLORS.revenue.base },
        itemStyle: { color: CHART_COLORS.revenue.base },
        areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: CHART_COLORS.revenue.base + '30' }, { offset: 1, color: CHART_COLORS.revenue.base + '05' }] } },
      },
      {
        name: 'Avg NIM',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: nimTrend,
        lineStyle: { color: CHART_COLORS.teal.base },
        itemStyle: { color: CHART_COLORS.teal.base },
      },
    ],
  };

  // --- Priority Actions ---
  const topAlerts = useMemo(() => {
    return [...ADVISORY_ALERTS]
      .sort((a, b) => (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9))
      .slice(0, 5);
  }, []);

  // --- Revenue Leakage ---
  const totalLeakage = useMemo(() => {
    return CUSTOMERS.reduce((s, c) => s + (c.ecosystem?.consolidationOpportunity ?? 0), 0);
  }, []);

  // --- Cross-sell Opportunities ---
  const crossSellOpps = useMemo(() => {
    return CUSTOMERS
      .filter((c) => c.ecosystem && c.ecosystem.walletSharePct < 50)
      .map((c) => ({
        id: c.id,
        name: c.name,
        walletShare: c.ecosystem!.walletSharePct,
        opportunity: c.ecosystem!.consolidationOpportunity,
      }))
      .sort((a, b) => b.opportunity - a.opportunity);
  }, []);

  // --- Relationship Strength ---
  const strengthData = useMemo(() => {
    return [...CUSTOMERS]
      .map((c) => ({
        name: c.name,
        score: Math.round((c.products.length * 5 + c.totalRevenue * 0.3 + c.raroc * 2) * 10) / 10,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
  }, []);

  const strengthOption: EChartsOption = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { top: 10, right: 30, bottom: 10, left: 150, containLabel: false },
    xAxis: { type: 'value', axisLabel: { show: false }, splitLine: { show: false } },
    yAxis: {
      type: 'category',
      data: strengthData.map((d) => d.name).reverse(),
      axisLabel: { fontSize: 11 },
    },
    series: [{
      type: 'bar',
      data: strengthData.map((d) => d.score).reverse(),
      barWidth: 14,
      itemStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 1, y2: 0,
          colorStops: [
            { offset: 0, color: CHART_COLORS.teal.base },
            { offset: 1, color: CHART_COLORS.blue.base },
          ],
        },
        borderRadius: [0, 4, 4, 0],
      },
      label: { show: true, position: 'right', formatter: '{c}', fontSize: 11 },
    }],
  };

  const insights = [
    `Portfolio of ${CUSTOMERS.length} SME clients generating ${formatCurrency(totalRevenue, true)} total revenue`,
    `Wallet leakage of ${formatCurrency(totalLeakage, true)} across ${crossSellOpps.length} under-banked clients`,
    `${topAlerts.filter((a) => a.severity === 'critical' || a.severity === 'high').length} high/critical priority alerts requiring attention`,
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Relationship Manager Dashboard</h2>
        <p className="text-muted-foreground">Portfolio overview and priority actions</p>
      </div>

      <ContextBar
        question={PAGE_CONTEXT['/dashboard/relationship-manager']?.question ?? ''}
        badges={[
          { label: `${CUSTOMERS.length} Clients` },
          { label: 'FY25-26' },
        ]}
      />

      <InsightBanner insights={insights} />

      {/* KPI Cards */}
      <SectionHeader title="Portfolio KPIs" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total AUM"
          value={`${Math.round(totalAUM).toLocaleString('en-IN')} Cr`}
          change="+5.2%"
          trend="up"
          trendPositive
          sparklineData={revenueSparkline}
          index={0}
        />
        <KPICard
          title="Total Revenue"
          value={formatCurrency(totalRevenue, true)}
          change={revDelta.value}
          trend={revDelta.direction}
          trendPositive={revDelta.isPositive}
          sparklineData={revenueSparkline}
          index={1}
        />
        <KPICard
          title="Average NIM"
          value={formatPercent(avgNIM)}
          change="+12 bps"
          trend="up"
          trendPositive
          sparklineData={nimSparkline}
          index={2}
        />
        <KPICard
          title="Average RAROC"
          value={formatPercent(avgRAROC)}
          change="+0.8%"
          trend="up"
          trendPositive
          index={3}
        />
      </div>

      {/* Trend Chart */}
      <SectionHeader title="Profit & NIM Trends" description="12-month portfolio trends" />
      <Card>
        <CardContent className="pt-6">
          <ReactECharts option={trendOption} style={{ height: 320 }} notMerge lazyUpdate />
          <InsightCaption
            text={`Portfolio NIM stable at ${formatPercent(avgNIM)} despite rate volatility — pricing discipline holding across ${CUSTOMERS.length} clients`}
            icon="trend"
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Priority Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Today&apos;s Priority Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topAlerts.map((alert) => (
              <div key={alert.id} className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
                <Badge variant={getSeverityBadgeVariant(alert.severity)}>
                  {alert.severity}
                </Badge>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] px-1.5">
                      {ALERT_TYPE_LABEL[alert.type] ?? alert.type}
                    </Badge>
                    {alert.clientName && (
                      <Link
                        href={`/dashboard/relationship-manager/client-360?client=${alert.clientId}`}
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        {alert.clientName}
                      </Link>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{alert.description}</p>
                </div>
              </div>
            ))}
            <Link
              href="/dashboard/relationship-manager/action-centre"
              className="block text-sm text-primary hover:underline text-center pt-2"
            >
              View all alerts &rarr;
            </Link>
          </CardContent>
        </Card>

        {/* Revenue Leakage & Cross-sell */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Revenue Leakage</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-rose-600 dark:text-rose-400">
                {formatCurrency(totalLeakage, true)}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Total wallet consolidation opportunity across {crossSellOpps.length + CUSTOMERS.filter((c) => c.ecosystem && c.ecosystem.walletSharePct >= 50 && c.ecosystem.consolidationOpportunity > 0).length} clients with AIS data
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Cross-Sell Opportunities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {crossSellOpps.slice(0, 5).map((c) => (
                  <div key={c.id} className="flex items-center justify-between py-1.5 border-b last:border-0">
                    <Link
                      href={`/dashboard/relationship-manager/client-360?client=${c.id}`}
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      {c.name}
                    </Link>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground">{c.walletShare}% wallet</span>
                      <Badge variant="secondary" className="text-xs">
                        {formatCurrency(c.opportunity, true)} opp
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Relationship Strength Index */}
      <SectionHeader title="Relationship Strength Index" description="Composite score: product depth, revenue, RAROC" />
      <Card>
        <CardContent className="pt-6">
          <ReactECharts option={strengthOption} style={{ height: 360 }} notMerge lazyUpdate />
        </CardContent>
      </Card>
    </div>
  );
}

export default function RMDashboardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-muted-foreground">Loading dashboard...</div>}>
      <RMDashboardContent />
    </Suspense>
  );
}
