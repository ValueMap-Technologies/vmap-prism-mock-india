'use client';

import { Suspense, useState } from 'react';
import { DashboardSkeleton } from '@/components/layout/dashboard-skeleton';
import { SectionHeader } from '@/components/layout/section-header';
import { InsightBanner } from '@/components/layout/insight-banner';
import { MetricCell } from '@/components/ui/metric-cell';
import { KPICard } from '@/components/charts/kpi-card';
import { TrendChart } from '@/components/charts/trend-chart';
import { PRODUCTS, PRODUCT_GROUPS } from '@/data/products';
import { PRODUCT_PERFORMANCE, getGroupAggregatedKPIs, getProductGroupPerformance } from '@/data/product-performance';
import { CUSTOMERS } from '@/data/customers';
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
import { ContextBar } from '@/components/layout/context-bar';
import { InsightCaption } from '@/components/charts/insight-caption';
import { PAGE_CONTEXT } from '@/config/context-questions';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

function GroupOverviewContent() {
  const t = useChartTheme();

  // Assets group is the PGM's entitled group
  const assetsGroup = PRODUCT_GROUPS.find(g => g.id === 'assets')!;
  const assetsProducts = getProductGroupPerformance('assets');
  const assetsKpis = getGroupAggregatedKPIs('assets');

  // Cross-product context
  const allProducts = PRODUCT_PERFORMANCE;

  // Group-level metrics
  const groupAUM = assetsKpis.volume;
  const groupRevenue = assetsKpis.revenue;
  const groupNim = assetsKpis.revenue > 0
    ? Math.round(((assetsKpis.revenue - assetsKpis.costOfFunds) / (assetsKpis.revenue * 8)) * 100 * 100) / 100
    : 0;
  const groupRaroc = assetsKpis.revenue > 0
    ? Math.round((assetsKpis.netIncome / (assetsKpis.revenue * 3.5)) * 100 * 100) / 100
    : 0;

  // Archetype distribution
  const archetypeCounts = CUSTOMERS.reduce((acc, c) => {
    acc[c.archetype] = (acc[c.archetype] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const archetypeChartData = Object.entries(archetypeCounts).map(([key, count]) => ({
    name: ARCHETYPE_LABELS[key as SeasonalArchetype] || key,
    value: count,
  }));

  // Industry distribution
  const industryCounts = CUSTOMERS.reduce((acc, c) => {
    acc[c.industry] = (acc[c.industry] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const industryChartData = Object.entries(industryCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value }));

  // Cross-product bar chart
  const crossProductData = allProducts.map(p => ({
    name: p.productName,
    revenue: Math.round(p.revenue * 10) / 10,
    netIncome: Math.round(p.netIncome * 10) / 10,
    entitled: p.entitlement === 'entitled',
  }));

  const crossProductOption: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      ...t.tooltip,
    },
    legend: {
      data: ['Revenue', 'Net Income'],
      textStyle: { color: t.legend.color },
      bottom: 0,
    },
    grid: { top: 20, left: 50, right: 20, bottom: 40 },
    xAxis: {
      type: 'category',
      data: crossProductData.map(d => d.name),
      axisLabel: { color: t.axisLabel.color, fontSize: 10, rotate: 25 },
      axisLine: { lineStyle: { color: t.axisLine.color } },
    },
    yAxis: {
      type: 'value',
      name: '₹M',
      nameTextStyle: { color: t.axisLabel.color },
      axisLabel: { color: t.axisLabel.color },
      splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
    },
    series: [
      {
        name: 'Revenue',
        type: 'bar',
        data: crossProductData.map(d => ({
          value: d.revenue,
          itemStyle: {
            color: d.entitled ? CHART_COLORS.revenue.base : CHART_COLORS.revenue.light,
            borderRadius: [3, 3, 0, 0],
          },
        })),
        barGap: '10%',
      },
      {
        name: 'Net Income',
        type: 'bar',
        data: crossProductData.map(d => ({
          value: d.netIncome,
          itemStyle: {
            color: d.entitled ? CHART_COLORS.netIncome.base : CHART_COLORS.netIncome.light,
            borderRadius: [3, 3, 0, 0],
          },
        })),
      },
    ],
    animationDuration: 800,
  };

  // Pie chart options
  const archetypePieOption: EChartsOption = {
    tooltip: {
      trigger: 'item',
      ...t.tooltip,
      formatter: (params: unknown) => {
        const p = params as { name: string; value: number; percent: number };
        return `<div style="font-weight:600">${p.name}</div><div>${p.value} clients (${p.percent}%)</div>`;
      },
    },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['50%', '50%'],
      data: archetypeChartData,
      label: {
        show: true,
        color: t.labelColor,
        fontSize: 11,
        formatter: '{b}\n{c}',
      },
      itemStyle: {
        borderColor: t.pieBorderColor,
        borderWidth: 2,
        borderRadius: 4,
      },
      emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.15)' } },
      color: SERIES_PALETTE,
    }],
    animationDuration: 800,
  };

  const industryPieOption: EChartsOption = {
    tooltip: {
      trigger: 'item',
      ...t.tooltip,
      formatter: (params: unknown) => {
        const p = params as { name: string; value: number; percent: number };
        return `<div style="font-weight:600">${p.name}</div><div>${p.value} clients (${p.percent}%)</div>`;
      },
    },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['50%', '50%'],
      data: industryChartData,
      label: {
        show: true,
        color: t.labelColor,
        fontSize: 11,
        formatter: '{b}\n{c}',
      },
      itemStyle: {
        borderColor: t.pieBorderColor,
        borderWidth: 2,
        borderRadius: 4,
      },
      emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.15)' } },
      color: [...SERIES_PALETTE, '#7c8db5', '#5a9e6f', '#c4903a', '#8b6cc4'],
    }],
    animationDuration: 800,
  };

  // 12-month trend (last 12 months)
  const monthlyAgg = assetsProducts[0]?.monthlyData.slice(-12).map((_, i) => {
    const idx = assetsProducts[0].monthlyData.length - 12 + i;
    const agg = assetsProducts.reduce(
      (acc, p) => ({
        revenue: acc.revenue + p.monthlyData[idx].revenue,
        netIncome: acc.netIncome + p.monthlyData[idx].netIncome,
        costOfFunds: acc.costOfFunds + p.monthlyData[idx].costOfFunds,
      }),
      { revenue: 0, netIncome: 0, costOfFunds: 0 }
    );
    return {
      month: assetsProducts[0].monthlyData[idx].month,
      revenue: Math.round(agg.revenue * 10) / 10,
      netIncome: Math.round(agg.netIncome * 10) / 10,
      costOfFunds: Math.round(agg.costOfFunds * 10) / 10,
    };
  }) || [];

  // All products table data
  const productTableData = allProducts.map(p => ({
    ...p,
    customerCount: CUSTOMERS.filter(c => c.products.includes(p.productId)).length,
  }));

  // Insights
  const topProduct = [...assetsProducts].sort((a, b) => b.revenue - a.revenue)[0];
  const insights = [
    `Assets group AUM at ${formatCurrency(groupAUM, true)} across ${assetsProducts.length} entitled products (TL, CC, OD)`,
    topProduct ? `${topProduct.productName} is the largest revenue contributor at ${formatCurrency(topProduct.revenue, true)}` : '',
    `Group RAROC at ${formatPercent(groupRaroc)} — ${groupRaroc >= 15 ? 'above' : 'below'} 15% hurdle rate`,
    `Cross-product context from ${allProducts.length - assetsProducts.length} additional products adds relationship depth`,
  ].filter(Boolean);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">PGM Portfolio Overview</h2>
        <p className="text-muted-foreground">Assets Product Group — Cross-Product Context View</p>
      </div>

      <ContextBar
        question={PAGE_CONTEXT['/dashboard/group']?.question ?? ''}
        badges={[
          { label: 'Assets Group' },
          { label: 'FY25-26' },
        ]}
      />

      <InsightBanner insights={insights} />

      <section className="space-y-4">
        <SectionHeader title="Group KPIs" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <KPICard
            title="Group AUM"
            value={`₹${groupAUM}Cr`}
            change="+5.2%"
            trend="up"
            trendPositive
            sparklineData={monthlyAgg.map(m => m.revenue)}
            status="good"
            index={0}
          />
          <KPICard
            title="Group Revenue"
            value={formatCurrency(groupRevenue, true)}
            change="+6.8%"
            trend="up"
            trendPositive
            status="good"
            target={formatCurrency(Math.round(groupRevenue * 1.08), true)}
            targetLabel="Budget"
            index={1}
          />
          <KPICard
            title="Group NIM"
            value={formatPercent(groupNim)}
            gauge={{ value: groupNim, max: 6, thresholds: [2, 3] }}
            status={groupNim >= 3 ? 'good' : groupNim >= 2 ? 'warning' : 'danger'}
            target="3.50%"
            index={2}
          />
          <KPICard
            title="Group RAROC"
            value={formatPercent(groupRaroc)}
            gauge={{ value: groupRaroc, max: 30, thresholds: [10, 15] }}
            status={groupRaroc >= 15 ? 'good' : groupRaroc >= 10 ? 'warning' : 'danger'}
            target="15.00%"
            index={3}
          />
        </div>
      </section>

      <Tabs defaultValue="products" className="space-y-6">
        <TabsList>
          <TabsTrigger value="products">Product Performance</TabsTrigger>
          <TabsTrigger value="distribution">Client Distribution</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="space-y-8">
          <section className="space-y-4">
            <SectionHeader title="Cross-Product Performance" description="Revenue & Net Income across entitled and context products" />
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Revenue & Net Income by Product</CardTitle>
                <p className="text-xs text-muted-foreground">Darker bars = entitled products (TL, CC, OD) | Lighter = context products</p>
              </CardHeader>
              <CardContent>
                <ReactECharts option={crossProductOption} style={{ height: 340 }} notMerge lazyUpdate />
                <InsightCaption
                  text={`${topProduct?.productName ?? 'Term Loan'} leads revenue at ${formatCurrency(topProduct?.revenue ?? 0, true)} — review cross-product margin mix for optimization`}
                  icon="trend"
                />
              </CardContent>
            </Card>
          </section>

          <section className="space-y-4">
            <SectionHeader title="Product Performance Table" description="All products with key metrics" />
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Complete Product Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Group</TableHead>
                      <TableHead className="text-center">Type</TableHead>
                      <TableHead className="text-right">Revenue</TableHead>
                      <TableHead className="text-right">Cost of Funds</TableHead>
                      <TableHead className="text-right">Net Income</TableHead>
                      <TableHead className="text-right">NIM</TableHead>
                      <TableHead className="text-right">RAROC</TableHead>
                      <TableHead className="text-right">Customers</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {productTableData.map((prod) => (
                      <TableRow key={prod.productId} className={prod.entitlement === 'entitled' ? 'bg-primary/5' : ''}>
                        <TableCell>
                          <Link href={`/dashboard/product-manager?product=${prod.productId}`} className="font-medium text-primary hover:underline">
                            {prod.productName}
                          </Link>
                          {prod.entitlement === 'entitled' && (
                            <Badge variant="outline" className="ml-2 text-[10px]">Entitled</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground capitalize">{prod.group.replace('-', ' ')}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant="secondary" className="text-[10px]">{prod.entitlement}</Badge>
                        </TableCell>
                        <TableCell className="text-right">{formatCurrency(prod.revenue, true)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(prod.costOfFunds, true)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(prod.netIncome, true)}</TableCell>
                        <TableCell className="text-right">
                          <MetricCell value={prod.nim} formatted={formatPercent(prod.nim)} thresholds={[2, 3]} />
                        </TableCell>
                        <TableCell className="text-right">
                          <MetricCell value={prod.raroc} formatted={formatPercent(prod.raroc)} thresholds={[10, 15]} />
                        </TableCell>
                        <TableCell className="text-right">{prod.customerCount}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </section>
        </TabsContent>

        <TabsContent value="distribution" className="space-y-8">
          <section className="space-y-4">
            <SectionHeader title="Archetype & Industry Mix" description="Customer distribution across seasonal archetypes and industries" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Archetype Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <ReactECharts option={archetypePieOption} style={{ height: 300 }} notMerge lazyUpdate />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Industry Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <ReactECharts option={industryPieOption} style={{ height: 300 }} notMerge lazyUpdate />
                </CardContent>
              </Card>
            </div>
          </section>
        </TabsContent>

        <TabsContent value="trends" className="space-y-8">
          <section className="space-y-4">
            <SectionHeader title="12-Month Group Trend" description="Revenue, Net Income and Cost of Funds for Assets group" />
            <TrendChart
              title="Assets Group — Monthly Trend (Last 12 Months)"
              data={monthlyAgg}
              lines={[
                { key: 'revenue', name: 'Revenue', color: CHART_COLORS.revenue.base },
                { key: 'netIncome', name: 'Net Income', color: CHART_COLORS.netIncome.base },
                { key: 'costOfFunds', name: 'Cost of Funds', color: CHART_COLORS.costOfFunds.base },
              ]}
              yAxisLabel="₹ Millions"
            />
          </section>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function GroupPortfolioOverview() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <GroupOverviewContent />
    </Suspense>
  );
}
