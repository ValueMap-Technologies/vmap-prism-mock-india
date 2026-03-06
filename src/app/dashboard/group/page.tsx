'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { DashboardSkeleton } from '@/components/layout/dashboard-skeleton';
import { SectionHeader } from '@/components/layout/section-header';
import { InsightBanner } from '@/components/layout/insight-banner';
import { MetricCell } from '@/components/ui/metric-cell';
import { KPICard } from '@/components/charts/kpi-card';
import { TrendChart } from '@/components/charts/trend-chart';
import { RevenueChart } from '@/components/charts/revenue-chart';
import { PRODUCT_GROUPS } from '@/data/products';
import { getProductGroupPerformance, getGroupAggregatedKPIs } from '@/data/product-performance';
import { formatCurrency, formatPercent, formatCount } from '@/lib/formatters';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ProductGroupType } from '@/types';
import Link from 'next/link';

function GroupDashboardContent() {
  const searchParams = useSearchParams();
  const groupParam = (searchParams.get('group') || 'assets') as ProductGroupType;
  const [selectedGroup, setSelectedGroup] = useState<ProductGroupType>(groupParam);

  const group = PRODUCT_GROUPS.find((g) => g.id === selectedGroup) || PRODUCT_GROUPS[0];
  const products = getProductGroupPerformance(selectedGroup);
  const kpis = getGroupAggregatedKPIs(selectedGroup);

  const productChartData = products.map((p) => ({
    name: p.productName.length > 15 ? p.productName.substring(0, 15) + '...' : p.productName,
    revenue: p.revenue,
    netIncome: p.netIncome,
  }));

  // Aggregate monthly data across products in group
  const monthlyAgg = products[0]?.monthlyData.map((_, i) => {
    const agg = products.reduce(
      (acc, p) => ({
        revenue: acc.revenue + p.monthlyData[i].revenue,
        netIncome: acc.netIncome + p.monthlyData[i].netIncome,
        costOfFunds: acc.costOfFunds + p.monthlyData[i].costOfFunds,
      }),
      { revenue: 0, netIncome: 0, costOfFunds: 0 }
    );
    return {
      month: products[0].monthlyData[i].month,
      revenue: Math.round(agg.revenue * 10) / 10,
      netIncome: Math.round(agg.netIncome * 10) / 10,
      costOfFunds: Math.round(agg.costOfFunds * 10) / 10,
    };
  }) || [];

  const groupRaroc = kpis.revenue > 0 ? Math.round((kpis.netIncome / (kpis.revenue * 3.5)) * 100 * 100) / 100 : 0;
  const groupNim = kpis.revenue > 0 ? Math.round(((kpis.revenue - kpis.costOfFunds) / (kpis.revenue * 8)) * 100 * 100) / 100 : 0;

  // Generate group insights
  const topProduct = [...products].sort((a, b) => b.revenue - a.revenue)[0];
  const bestRarocProduct = [...products].sort((a, b) => b.raroc - a.raroc)[0];
  const costRatio = kpis.revenue > 0 ? Math.round((kpis.costOfFunds / kpis.revenue) * 100) : 0;
  const groupInsights = [
    `${group.name} generating ${formatCurrency(kpis.revenue, true)} revenue across ${products.length} products`,
    topProduct ? `${topProduct.productName} is the largest contributor at ${formatCurrency(topProduct.revenue, true)} revenue` : '',
    bestRarocProduct ? `${bestRarocProduct.productName} delivers best risk-adjusted returns (RAROC ${formatPercent(bestRarocProduct.raroc)})` : '',
    `Cost of funds at ${costRatio}% of revenue; group NIM at ${formatPercent(groupNim)}`,
  ].filter(Boolean);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Product Group Dashboard</h2>
        <p className="text-muted-foreground">{group.name} — Group Performance (Layer 2)</p>
      </div>

      <Tabs value={selectedGroup} onValueChange={(v) => setSelectedGroup(v as ProductGroupType)}>
        <TabsList className="flex-wrap">
          {PRODUCT_GROUPS.map((g) => (
            <TabsTrigger key={g.id} value={g.id}>{g.name}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <InsightBanner insights={groupInsights} />

      <section className="space-y-4">
        <SectionHeader title="Key Metrics" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <KPICard title="Group Revenue" value={formatCurrency(kpis.revenue, true)} change="+6.8%" trend="up" trendPositive status="good" target={formatCurrency(Math.round(kpis.revenue * 1.08), true)} targetLabel="Budget" index={0} />
          <KPICard title="Net Income" value={formatCurrency(kpis.netIncome, true)} change="+9.4%" trend="up" trendPositive status="good" target={formatCurrency(Math.round(kpis.netIncome * 1.05), true)} targetLabel="Budget" index={1} />
          <KPICard title="RAROC" value={formatPercent(groupRaroc)} gauge={{ value: groupRaroc, max: 30, thresholds: [10, 15] }} status={groupRaroc >= 15 ? 'good' : groupRaroc >= 10 ? 'warning' : 'danger'} target="15.00%" index={2} />
          <KPICard title="NIM" value={formatPercent(groupNim)} gauge={{ value: groupNim, max: 6, thresholds: [2, 3] }} status={groupNim >= 3 ? 'good' : groupNim >= 2 ? 'warning' : 'danger'} target="3.50%" index={3} />
          <KPICard title="Total Volume" value={formatCurrency(kpis.volume, true)} subtitle="outstanding" status="good" index={4} />
          <KPICard title="Customers" value={formatCount(kpis.customerCount)} status="good" index={5} />
        </div>
      </section>

      {/* Charts — 3/5 + 2/5 split */}
      <section className="space-y-4">
        <SectionHeader title="Revenue & Trends" />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-3">
            <RevenueChart title="Product-wise Revenue & Net Income" data={productChartData} />
          </div>
          <div className="lg:col-span-2">
            <TrendChart
              title="Group Monthly Trend"
              data={monthlyAgg}
              lines={[
                { key: 'revenue', name: 'Revenue', color: '#2563a0' },
                { key: 'netIncome', name: 'Net Income', color: '#0d7377' },
                { key: 'costOfFunds', name: 'Cost of Funds', color: '#b44554' },
              ]}
              yAxisLabel="₹ Millions"
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeader title="Product Breakdown" description="Individual product performance within group" />
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Individual Product Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">Cost of Funds</TableHead>
                  <TableHead className="text-right">Net Income</TableHead>
                  <TableHead className="text-right">Volume</TableHead>
                  <TableHead className="text-right">Yield</TableHead>
                  <TableHead className="text-right">RAROC</TableHead>
                  <TableHead className="text-right">Customers</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((prod) => (
                  <TableRow key={prod.productId}>
                    <TableCell>
                      <Link href={`/dashboard/product-manager?product=${prod.productId}`} className="font-medium text-primary hover:underline">
                        {prod.productName}
                      </Link>
                    </TableCell>
                    <TableCell className="text-right">{formatCurrency(prod.revenue, true)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(prod.costOfFunds, true)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(prod.netIncome, true)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(prod.volume, true)}</TableCell>
                    <TableCell className="text-right">
                      <MetricCell value={prod.yield} formatted={formatPercent(prod.yield)} thresholds={[6, 9]} />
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
    </div>
  );
}

export default function GroupDashboard() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <GroupDashboardContent />
    </Suspense>
  );
}
