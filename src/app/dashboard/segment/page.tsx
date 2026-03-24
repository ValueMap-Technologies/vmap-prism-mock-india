'use client';

import { Suspense } from 'react';
import { DashboardSkeleton } from '@/components/layout/dashboard-skeleton';
import { SectionHeader } from '@/components/layout/section-header';
import { KPICard } from '@/components/charts/kpi-card';
import { SEGMENTS } from '@/data/segments';
import { CUSTOMERS, getAISEnabledCustomers } from '@/data/customers';
import { PRODUCT_PERFORMANCE } from '@/data/product-performance';
import { formatCurrency, formatPercent, formatCount } from '@/lib/formatters';
import { CHART_COLORS, SERIES_PALETTE } from '@/lib/chart-theme';
import { useChartTheme } from '@/hooks/use-chart-theme';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import Link from 'next/link';
import { ARCHETYPE_LABELS } from '@/types';
import type { SeasonalArchetype } from '@/types';
import {
  TrendingUp, TrendingDown, ShieldAlert, Target, Crosshair,
  ArrowUpRight, ArrowRight, Users, Wallet,
} from 'lucide-react';
import { ContextBar } from '@/components/layout/context-bar';
import { InsightCaption } from '@/components/charts/insight-caption';
import { PAGE_CONTEXT } from '@/config/context-questions';
import { getCustomerRowStatus, getRowStatusClass } from '@/lib/row-status';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

function SegmentCockpitContent() {
  const t = useChartTheme();
  const segment = SEGMENTS[0];
  const monthlyData = segment.monthlyData;
  const last12 = monthlyData.slice(-12);

  // Compute AUM from product volumes
  const totalAUM = PRODUCT_PERFORMANCE.reduce((sum, p) => sum + p.volume, 0);

  // KPI data with sparklines
  const revenueSparkline = last12.map(m => m.revenue);
  const niSparkline = last12.map(m => m.netIncome);
  const nimSparkline = last12.map(m => m.nim);
  const rarocSparkline = last12.map(m => m.raroc);

  // --- Archetype-level aggregations ---
  const archetypes = ['harvest-depositor', 'q4-capex-spender', 'trade-cycle-trader', 'festival-retailer', 'steady-state-operator'] as SeasonalArchetype[];

  const archetypeData = archetypes.map(arch => {
    const clients = CUSTOMERS.filter(c => c.archetype === arch);
    const revenue = clients.reduce((s, c) => s + c.totalRevenue, 0);
    const netIncome = clients.reduce((s, c) => s + c.netIncome, 0);
    const riskCost = clients.reduce((s, c) => s + c.totalCost * 0.15, 0); // approx risk cost
    const totalCost = clients.reduce((s, c) => s + c.totalCost, 0);
    const aum = clients.reduce((s, c) => {
      return s + c.productHoldings.reduce((ps, ph) => ps + ph.volume, 0);
    }, 0);

    return {
      archetype: arch,
      label: ARCHETYPE_LABELS[arch],
      count: clients.length,
      revenue: Math.round(revenue * 10) / 10,
      netIncome: Math.round(netIncome * 10) / 10,
      riskCost: Math.round(riskCost * 10) / 10,
      totalCost: Math.round(totalCost * 10) / 10,
      aum: Math.round(aum * 10) / 10,
    };
  });

  // Growth vs Risk scatter
  const scatterOption: EChartsOption = {
    tooltip: {
      trigger: 'item',
      ...t.tooltip,
      formatter: (params: unknown) => {
        const p = params as { data: [number, number, number, string] };
        return `<div style="font-weight:600">${p.data[3]}</div>
          <div>Revenue: ₹${p.data[0].toFixed(1)}M</div>
          <div>Risk Cost: ₹${p.data[1].toFixed(1)}M</div>
          <div>AUM: ₹${p.data[2].toFixed(1)}Cr</div>`;
      },
    },
    grid: { top: 40, left: 60, right: 40, bottom: 50 },
    xAxis: {
      name: 'Revenue (₹M)',
      nameLocation: 'middle',
      nameGap: 30,
      nameTextStyle: { color: t.axisLabel.color, fontWeight: 'bold' as const },
      type: 'value',
      axisLabel: { color: t.axisLabel.color },
      axisLine: { lineStyle: { color: t.axisLine.color } },
      splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
    },
    yAxis: {
      name: 'Risk Cost (₹M)',
      nameLocation: 'middle',
      nameGap: 45,
      nameTextStyle: { color: t.axisLabel.color, fontWeight: 'bold' as const },
      type: 'value',
      axisLabel: { color: t.axisLabel.color },
      splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
    },
    series: [{
      type: 'scatter',
      symbolSize: (data: number[]) => Math.max(20, Math.min(70, data[2] * 1.5)),
      data: archetypeData.map((d, i) => ({
        value: [d.revenue, d.riskCost, d.aum, d.label],
        itemStyle: { color: SERIES_PALETTE[i], opacity: 0.8 },
      })),
      label: {
        show: true,
        position: 'top',
        color: t.labelColor,
        fontSize: 10,
        formatter: (params: unknown) => {
          const p = params as { data: { value: [number, number, number, string] } };
          return p.data.value[3].split(' ')[0]; // first word
        },
      },
      emphasis: {
        itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.3)' },
      },
    }],
    animationDuration: 1000,
  };

  // Profit pools stacked bar
  const profitPoolOption: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      ...t.tooltip,
    },
    grid: { top: 20, left: 60, right: 30, bottom: 40 },
    xAxis: {
      type: 'category',
      data: archetypeData.map(d => d.label),
      axisLabel: { color: t.axisLabel.color, fontSize: 10, rotate: 15 },
      axisLine: { lineStyle: { color: t.axisLine.color } },
    },
    yAxis: {
      type: 'value',
      name: '₹M',
      nameTextStyle: { color: t.axisLabel.color },
      axisLabel: { color: t.axisLabel.color },
      splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
    },
    series: [{
      name: 'Net Income',
      type: 'bar',
      data: archetypeData.map((d, i) => ({
        value: d.netIncome,
        itemStyle: { color: SERIES_PALETTE[i], borderRadius: [4, 4, 0, 0] },
      })),
      barWidth: 40,
      label: {
        show: true,
        position: 'top',
        color: t.labelColor,
        fontSize: 10,
        fontWeight: 600,
        formatter: (params: unknown) => `₹${(params as { value: number }).value.toFixed(0)}M`,
      },
    }],
    animationDuration: 800,
  };

  // --- Wallet Leakage ---
  const aisClients = getAISEnabledCustomers();
  const aisClientsWithData = aisClients.filter(c => c.ecosystem && c.ecosystem.consentStatus === 'granted');
  const totalLeakage = aisClientsWithData.reduce((sum, c) => sum + (c.ecosystem?.consolidationOpportunity || 0), 0);

  // Leakage by archetype
  const leakageByArchetype = archetypes.map(arch => {
    const clients = aisClientsWithData.filter(c => c.archetype === arch);
    const leakage = clients.reduce((s, c) => s + (c.ecosystem?.consolidationOpportunity || 0), 0);
    return { label: ARCHETYPE_LABELS[arch], value: Math.round(leakage * 10) / 10 };
  }).filter(d => d.value > 0);

  const leakageOption: EChartsOption = {
    tooltip: { trigger: 'axis', ...t.tooltip },
    grid: { top: 20, left: 60, right: 20, bottom: 40 },
    xAxis: {
      type: 'category',
      data: leakageByArchetype.map(d => d.label),
      axisLabel: { color: t.axisLabel.color, fontSize: 10, rotate: 15 },
      axisLine: { lineStyle: { color: t.axisLine.color } },
    },
    yAxis: {
      type: 'value',
      name: '₹Cr',
      nameTextStyle: { color: t.axisLabel.color },
      axisLabel: { color: t.axisLabel.color },
      splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
    },
    series: [{
      type: 'bar',
      data: leakageByArchetype.map((d, i) => ({
        value: d.value,
        itemStyle: { color: CHART_COLORS.amber.base, borderRadius: [4, 4, 0, 0] },
      })),
      barWidth: 35,
      label: {
        show: true,
        position: 'top',
        color: t.labelColor,
        fontSize: 10,
        fontWeight: 600,
        formatter: (params: unknown) => `₹${(params as { value: number }).value.toFixed(1)}Cr`,
      },
    }],
    animationDuration: 800,
  };

  // Top wallet consolidation clients
  const topConsolidationClients = [...aisClientsWithData]
    .sort((a, b) => (b.ecosystem?.consolidationOpportunity || 0) - (a.ecosystem?.consolidationOpportunity || 0))
    .slice(0, 8);

  // --- Anchor-led SCF Cluster ---
  const anchorClient = CUSTOMERS.find(c => c.name === 'Rathi Steel Works')!;
  const anchorEcosystem = anchorClient?.ecosystem;
  // Simulate cluster: top revenue clients connected to anchor industry
  const clusterClients = CUSTOMERS.filter(c =>
    c.industry === anchorClient?.industry || c.id === anchorClient?.id
  ).slice(0, 5);
  const clusterRevenue = clusterClients.reduce((s, c) => s + c.totalRevenue, 0);
  const clusterRisk = clusterClients.reduce((s, c) => s + c.totalCost * 0.15, 0);

  // --- Decision prompts ---
  const bestGrowthArchetype = [...archetypeData]
    .sort((a, b) => (b.revenue / (b.riskCost || 1)) - (a.revenue / (a.riskCost || 1)))[0];
  const highestRiskArchetype = [...archetypeData]
    .sort((a, b) => b.riskCost - a.riskCost)[0];
  const topRecaptureClient = topConsolidationClients[0];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b pb-4">
        <div className="flex items-center gap-3 mb-1">
          <Badge variant="outline" className="text-xs bg-primary/5 border-primary/30">BOARD-READY VIEW</Badge>
          <Badge variant="outline" className="text-xs">SME Banking</Badge>
        </div>
        <h2 className="text-2xl font-bold tracking-tight">Segment Head Cockpit</h2>
        <p className="text-muted-foreground">One-page decision view — Where do we grow, where do we tighten, and why?</p>
      </div>

      <ContextBar
        question={PAGE_CONTEXT['/dashboard/segment']?.question ?? ''}
        badges={[
          { label: 'SME Segment' },
          { label: 'FY25-26' },
          { label: `${CUSTOMERS.length} Clients` },
        ]}
      />

      {/* Segment Health KPIs */}
      <section className="space-y-4">
        <SectionHeader title="Segment Health" description="Key metrics with trend sparklines and target benchmarks" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <KPICard
            title="Revenue"
            value={formatCurrency(segment.revenue, true)}
            change="+7.5%"
            trend="up"
            trendPositive
            sparklineData={revenueSparkline}
            status="good"
            target={formatCurrency(Math.round(segment.revenue * 1.1), true)}
            targetLabel="Target"
            index={0}
          />
          <KPICard
            title="Net Income"
            value={formatCurrency(segment.netIncome, true)}
            change="+10.2%"
            trend="up"
            trendPositive
            sparklineData={niSparkline}
            status="good"
            target={formatCurrency(Math.round(segment.netIncome * 1.05), true)}
            targetLabel="Target"
            index={1}
          />
          <KPICard
            title="NIM"
            value={formatPercent(segment.nim)}
            change="-0.03%"
            trend="down"
            trendPositive={false}
            sparklineData={nimSparkline}
            gauge={{ value: segment.nim, max: 6, thresholds: [2, 3] }}
            status={segment.nim >= 3 ? 'good' : segment.nim >= 2 ? 'warning' : 'danger'}
            target="3.50%"
            index={2}
          />
          <KPICard
            title="RAROC"
            value={formatPercent(segment.raroc)}
            change="+0.8%"
            trend="up"
            trendPositive
            sparklineData={rarocSparkline}
            gauge={{ value: segment.raroc, max: 30, thresholds: [10, 15] }}
            status={segment.raroc >= 15 ? 'good' : segment.raroc >= 10 ? 'warning' : 'danger'}
            target="15.00%"
            index={3}
          />
          <KPICard
            title="Customers"
            value={formatCount(segment.customerCount)}
            subtitle="active SME clients"
            status="good"
            index={4}
          />
          <KPICard
            title="AUM"
            value={`₹${totalAUM}Cr`}
            subtitle="across 10 products"
            status="good"
            index={5}
          />
        </div>
      </section>

      <Tabs defaultValue="performance" className="space-y-6">
        <TabsList>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="wallet">Wallet & Ecosystem</TabsTrigger>
          <TabsTrigger value="decisions">Decisions & Drill-Down</TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="space-y-8">
      {/* Growth vs Risk + Profit Pools */}
      <section className="space-y-4">
        <SectionHeader title="Growth vs Risk Concentration" description="Archetype clusters: Revenue vs Risk Cost (bubble size = AUM)" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Revenue vs Risk — Archetype Clusters</CardTitle>
              <p className="text-xs text-muted-foreground">Bubble size represents AUM concentration</p>
            </CardHeader>
            <CardContent>
              <ReactECharts option={scatterOption} style={{ height: 360 }} notMerge lazyUpdate />
              <InsightCaption
                text={`${bestGrowthArchetype.label} shows highest revenue-to-risk ratio at ${(bestGrowthArchetype.revenue / (bestGrowthArchetype.riskCost || 1)).toFixed(1)}x — strongest risk-adjusted growth cluster`}
                icon="trend"
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Profit Pools by Archetype</CardTitle>
              <p className="text-xs text-muted-foreground">Net income contribution per seasonal archetype</p>
            </CardHeader>
            <CardContent>
              <ReactECharts option={profitPoolOption} style={{ height: 360 }} notMerge lazyUpdate />
              <InsightCaption
                text={`${highestRiskArchetype.label} carries highest risk cost at ₹${highestRiskArchetype.riskCost.toFixed(0)}M across ${highestRiskArchetype.count} clients — review risk-adjusted returns`}
                icon="alert"
              />
            </CardContent>
          </Card>
        </div>
      </section>

        </TabsContent>

        <TabsContent value="wallet" className="space-y-8">
      {/* Wallet Leakage */}
      <section className="space-y-4">
        <SectionHeader title="Wallet Leakage" description="AIS-enabled clients with consolidation opportunity from partner banks" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card className="border-l-4 border-l-amber-500/60">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-amber-500/10">
                  <Wallet className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Wallet Leakage</p>
                  <p className="text-3xl font-bold text-amber-700 dark:text-amber-400">₹{totalLeakage.toFixed(1)}Cr</p>
                  <p className="text-xs text-muted-foreground">{aisClientsWithData.length} AIS-enabled clients</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Leakage by Archetype</CardTitle>
            </CardHeader>
            <CardContent>
              <ReactECharts option={leakageOption} style={{ height: 220 }} notMerge lazyUpdate />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top Consolidation Opportunities</CardTitle>
            <p className="text-xs text-muted-foreground">Clients with highest partner bank balances available for recapture</p>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Archetype</TableHead>
                  <TableHead>Tier</TableHead>
                  <TableHead className="text-right">Our Balance</TableHead>
                  <TableHead className="text-right">Partner Balance</TableHead>
                  <TableHead className="text-right">Wallet Share</TableHead>
                  <TableHead className="text-right">Opportunity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topConsolidationClients.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      <Link href={`/dashboard/relationship-manager/client-360?client=${c.id}`} className="font-medium text-primary hover:underline">
                        {c.name}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge variant="seasonal" className="text-[10px]">{ARCHETYPE_LABELS[c.archetype]}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize text-[10px]">{c.tier}</Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">₹{c.ecosystem?.internalBalance.toFixed(1)}Cr</TableCell>
                    <TableCell className="text-right tabular-nums">₹{c.ecosystem?.partnerBalance.toFixed(1)}Cr</TableCell>
                    <TableCell className="text-right tabular-nums">
                      <span className={c.ecosystem!.walletSharePct >= 50 ? 'text-teal-600 dark:text-teal-400' : 'text-amber-600 dark:text-amber-400'}>
                        {c.ecosystem?.walletSharePct}%
                      </span>
                    </TableCell>
                    <TableCell className="text-right tabular-nums font-semibold text-amber-700 dark:text-amber-400">
                      ₹{c.ecosystem?.consolidationOpportunity.toFixed(1)}Cr
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>

      {/* Anchor-led SCF Cluster */}
      <section className="space-y-4">
        <SectionHeader title="Anchor-Led SCF Cluster" description="Supply chain finance cluster performance around anchor client" />
        <Card className="border-l-4 border-l-blue-500/60">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2.5 rounded-lg bg-blue-500/10">
                    <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Anchor Client</p>
                    <p className="text-lg font-bold">{anchorClient?.name || 'Rathi Steel Works'}</p>
                    <Badge variant="outline" className="capitalize text-[10px] mt-1">
                      {anchorClient?.tier} | {anchorClient?.industry}
                    </Badge>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Cluster Revenue</p>
                    <p className="text-lg font-bold">₹{clusterRevenue.toFixed(1)}M</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Cluster Risk Cost</p>
                    <p className="text-lg font-bold">₹{clusterRisk.toFixed(1)}M</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Cluster Clients</p>
                    <p className="text-lg font-bold">{clusterClients.length}</p>
                  </div>
                </div>
              </div>
              <div className="flex-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-3">Cluster Members</p>
                <div className="space-y-2">
                  {clusterClients.map(c => (
                    <div key={c.id} className="flex items-center justify-between text-sm p-2 rounded bg-muted/30">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${c.id === anchorClient?.id ? 'bg-blue-500' : 'bg-muted-foreground/40'}`} />
                        <Link href={`/dashboard/relationship-manager/client-360?client=${c.id}`} className="text-primary hover:underline text-xs font-medium">
                          {c.name}
                        </Link>
                      </div>
                      <span className="text-xs tabular-nums text-muted-foreground">₹{c.totalRevenue.toFixed(1)}M</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

        </TabsContent>

        <TabsContent value="decisions" className="space-y-8">
      {/* Decision Prompts */}
      <section className="space-y-4">
        <SectionHeader title="Decision Prompts" description="Strategic recommendations based on segment intelligence" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-t-4 border-t-teal-500 bg-gradient-to-b from-teal-500/5 to-transparent">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">Where should we grow?</p>
              </div>
              <p className="text-lg font-bold mb-1">{bestGrowthArchetype.label}</p>
              <p className="text-sm text-muted-foreground mb-3">
                Highest revenue-to-risk ratio at {(bestGrowthArchetype.revenue / (bestGrowthArchetype.riskCost || 1)).toFixed(1)}x.
                Revenue ₹{bestGrowthArchetype.revenue.toFixed(0)}M with only ₹{bestGrowthArchetype.riskCost.toFixed(0)}M risk cost.
              </p>
              <Link href="/dashboard/product-manager/seasonal" className="flex items-center gap-1 text-xs text-teal-600 dark:text-teal-400 hover:underline">
                View Seasonal Patterns <ArrowUpRight className="h-3 w-3" />
              </Link>
            </CardContent>
          </Card>

          <Card className="border-t-4 border-t-rose-500 bg-gradient-to-b from-rose-500/5 to-transparent">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-3">
                <ShieldAlert className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                <p className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">Where should we tighten?</p>
              </div>
              <p className="text-lg font-bold mb-1">{highestRiskArchetype.label}</p>
              <p className="text-sm text-muted-foreground mb-3">
                Highest risk concentration with ₹{highestRiskArchetype.riskCost.toFixed(0)}M risk cost across {highestRiskArchetype.count} clients.
                Risk-adjusted returns need review.
              </p>
              <Link href="/dashboard/group/commitments" className="flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400 hover:underline">
                View Commitment Health <ArrowUpRight className="h-3 w-3" />
              </Link>
            </CardContent>
          </Card>

          <Card className="border-t-4 border-t-amber-500 bg-gradient-to-b from-amber-500/5 to-transparent">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-3">
                <Target className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                <p className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">Key wallet recapture</p>
              </div>
              {topRecaptureClient && (
                <>
                  <p className="text-lg font-bold mb-1">{topRecaptureClient.name}</p>
                  <p className="text-sm text-muted-foreground mb-3">
                    ₹{topRecaptureClient.ecosystem?.consolidationOpportunity.toFixed(1)}Cr consolidation opportunity.
                    Current wallet share: {topRecaptureClient.ecosystem?.walletSharePct}%.
                    {topRecaptureClient.ecosystem?.partnerBalance ? ` ₹${topRecaptureClient.ecosystem.partnerBalance.toFixed(1)}Cr at partner banks.` : ''}
                  </p>
                  <Link href={`/dashboard/relationship-manager/client-360?client=${topRecaptureClient.id}`} className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 hover:underline">
                    View Client 360 <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Drill-down links */}
      <section className="space-y-4">
        <SectionHeader title="Drill-Down" description="Navigate to detailed views" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'PGM Portfolio', href: '/dashboard/group', desc: 'Assets group overview' },
            { label: 'PGM Profitability', href: '/dashboard/group/profitability', desc: 'P&L waterfall' },
            { label: 'Product Manager', href: '/dashboard/product-manager', desc: 'Product-level analytics' },
            { label: 'RM Dashboard', href: '/dashboard/relationship-manager', desc: 'Client relationships' },
          ].map((link) => (
            <Link key={link.href} href={link.href}>
              <Card className="hover:border-primary transition-colors cursor-pointer h-full">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold">{link.label}</p>
                    <p className="text-xs text-muted-foreground">{link.desc}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function SegmentCockpit() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <SegmentCockpitContent />
    </Suspense>
  );
}
