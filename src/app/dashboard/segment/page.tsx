'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { DashboardSkeleton } from '@/components/layout/dashboard-skeleton';
import { SectionHeader } from '@/components/layout/section-header';
import { InsightBanner } from '@/components/layout/insight-banner';
import { MetricCell } from '@/components/ui/metric-cell';
import { KPICard } from '@/components/charts/kpi-card';
import { TrendChart } from '@/components/charts/trend-chart';
import { RadarChart } from '@/components/charts/radar-chart';
import { SEGMENTS, getSegment } from '@/data/segments';
import { getCustomersBySegment } from '@/data/customers';
import { PRODUCT_PERFORMANCE } from '@/data/product-performance';
import { PRODUCT_GROUPS } from '@/data/products';
import { formatCurrency, formatPercent, formatCount } from '@/lib/formatters';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Link from 'next/link';
import { useState } from 'react';

function SegmentDashboardContent() {
  const searchParams = useSearchParams();
  const segmentParam = searchParams.get('segment') || 'corporate';
  const [selectedSegment, setSelectedSegment] = useState(segmentParam);

  const segment = getSegment(selectedSegment) || SEGMENTS[0];
  const customers = getCustomersBySegment(selectedSegment);
  const topCustomers = [...customers].sort((a, b) => b.netIncome - a.netIncome).slice(0, 10);

  // Aggregate product group performance for this segment
  const groupPerformance = PRODUCT_GROUPS.map((group) => {
    const products = PRODUCT_PERFORMANCE.filter((p) => p.group === group.id);
    const total = products.reduce(
      (acc, p) => ({
        revenue: acc.revenue + p.revenue,
        netIncome: acc.netIncome + p.netIncome,
        volume: acc.volume + p.volume,
      }),
      { revenue: 0, netIncome: 0, volume: 0 }
    );
    return { id: group.id, name: group.name, ...total };
  });

  const industryBreakdown = customers.reduce((acc, c) => {
    const existing = acc.find((a) => a.industry === c.industry);
    if (existing) {
      existing.revenue += c.totalRevenue;
      existing.customers += 1;
    } else {
      acc.push({ industry: c.industry, revenue: c.totalRevenue, customers: 1 });
    }
    return acc;
  }, [] as Array<{ industry: string; revenue: number; customers: number }>)
    .sort((a, b) => b.revenue - a.revenue);

  // Generate segment insights
  const topIndustry = industryBreakdown[0];
  const topCust = topCustomers[0];
  const revenueShare = Math.round((segment.revenue / SEGMENTS.reduce((a, s) => a + s.revenue, 0)) * 100);
  const segInsights = [
    `${segment.name} contributes ${revenueShare}% of enterprise revenue at ${formatCurrency(segment.revenue, true)}`,
    segment.raroc >= 15
      ? `RAROC at ${formatPercent(segment.raroc)} — above hurdle rate`
      : `RAROC at ${formatPercent(segment.raroc)} — below 15% hurdle rate, review pricing`,
    topIndustry ? `${topIndustry.industry} is the top industry with ${formatCurrency(topIndustry.revenue, true)} revenue across ${topIndustry.customers} customers` : '',
    topCust ? `${topCust.name} leads with ${formatCurrency(topCust.netIncome, true)} net income (RAROC ${formatPercent(topCust.raroc)})` : '',
  ].filter(Boolean);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Segment Dashboard</h2>
          <p className="text-muted-foreground">{segment.name} — Performance Overview</p>
        </div>
      </div>

      <Tabs value={selectedSegment} onValueChange={setSelectedSegment}>
        <TabsList>
          {SEGMENTS.map((s) => (
            <TabsTrigger key={s.id} value={s.id}>{s.name.replace(' Banking', '')}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <InsightBanner insights={segInsights} />

      <section className="space-y-4">
        <SectionHeader title="Key Metrics" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <KPICard title="Revenue" value={formatCurrency(segment.revenue, true)} change="+7.5%" trend="up" trendPositive sparklineData={segment.monthlyData.map((m: { revenue: number }) => m.revenue)} status="good" target={formatCurrency(Math.round(segment.revenue * 1.1), true)} targetLabel="Budget" index={0} />
          <KPICard title="Net Income" value={formatCurrency(segment.netIncome, true)} change="+10.2%" trend="up" trendPositive sparklineData={segment.monthlyData.map((m: { netIncome: number }) => m.netIncome)} status="good" target={formatCurrency(Math.round(segment.netIncome * 1.05), true)} targetLabel="Budget" index={1} />
          <KPICard title="RAROC" value={formatPercent(segment.raroc)} change="+0.8%" trend="up" trendPositive gauge={{ value: segment.raroc, max: 30, thresholds: [10, 15] }} status={segment.raroc >= 15 ? 'good' : segment.raroc >= 10 ? 'warning' : 'danger'} target="15.00%" index={2} />
          <KPICard title="NIM" value={formatPercent(segment.nim)} change="-0.03%" trend="down" trendPositive={false} gauge={{ value: segment.nim, max: 6, thresholds: [2, 3] }} status={segment.nim >= 3 ? 'good' : segment.nim >= 2 ? 'warning' : 'danger'} target="3.50%" index={3} />
          <KPICard title="Customers" value={formatCount(segment.customerCount)} subtitle="active" status="good" index={4} />
          <KPICard title="Products" value={formatCount(segment.productCount)} subtitle="active" status="good" index={5} />
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeader title="Trend & Comparison" description="Monthly performance and segment positioning" />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-3">
            <TrendChart
              title={`${segment.name} — Monthly Trend`}
              data={segment.monthlyData}
              lines={[
                { key: 'revenue', name: 'Revenue', color: '#2563a0' },
                { key: 'netIncome', name: 'Net Income', color: '#0d7377' },
              ]}
              yAxisLabel="₹ Millions"
            />
          </div>
          <div className="lg:col-span-2">
            <RadarChart
              title="Segment Comparison"
              indicators={[
                { name: 'Revenue', max: 2000 },
                { name: 'RAROC', max: 35 },
                { name: 'NIM', max: 6 },
                { name: 'ROE', max: 30 },
                { name: 'Customers', max: 20 },
              ]}
              series={SEGMENTS.map((s) => ({
                name: s.name.replace(' Banking', ''),
                values: [s.revenue, s.raroc, s.nim, s.roe, s.customerCount],
              }))}
              height={350}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeader title="Breakdown" description="Product groups & industry distribution" />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle className="text-base">Product Group Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product Group</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">Net Income</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {groupPerformance.map((g) => (
                    <TableRow key={g.id}>
                      <TableCell>
                        <Link href={`/dashboard/group?group=${g.id}`} className="font-medium text-primary hover:underline">
                          {g.name}
                        </Link>
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(g.revenue, true)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(g.netIncome, true)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Industry Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Industry</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">Customers</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {industryBreakdown.map((ind) => (
                    <TableRow key={ind.industry}>
                      <TableCell className="font-medium">{ind.industry}</TableCell>
                      <TableCell className="text-right">{formatCurrency(ind.revenue, true)}</TableCell>
                      <TableCell className="text-right">{ind.customers}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeader title="Relationships" description="Top customers in this segment" />
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top Customers — {segment.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Industry</TableHead>
                  <TableHead>Tier</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">Net Income</TableHead>
                  <TableHead className="text-right">RAROC</TableHead>
                  <TableHead className="text-right">Products</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topCustomers.map((cust) => (
                  <TableRow key={cust.id}>
                    <TableCell>
                      <Link href={`/dashboard/relationship?customer=${cust.id}`} className="font-medium text-primary hover:underline">
                        {cust.name}
                      </Link>
                    </TableCell>
                    <TableCell>{cust.industry}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">{cust.tier}</Badge>
                    </TableCell>
                    <TableCell className="text-right">{formatCurrency(cust.totalRevenue, true)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(cust.netIncome, true)}</TableCell>
                    <TableCell className="text-right">
                      <MetricCell value={cust.raroc} formatted={formatPercent(cust.raroc)} thresholds={[10, 15]} />
                    </TableCell>
                    <TableCell className="text-right">{cust.products.length}</TableCell>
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

export default function SegmentDashboard() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <SegmentDashboardContent />
    </Suspense>
  );
}
