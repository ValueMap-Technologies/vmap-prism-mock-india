'use client';

import { KPICard } from '@/components/charts/kpi-card';
import { RevenueChart } from '@/components/charts/revenue-chart';
import { TrendChart } from '@/components/charts/trend-chart';
import { SegmentPie } from '@/components/charts/segment-pie';
import { SectionHeader } from '@/components/layout/section-header';
import { SEGMENTS, getTotalKPIs, getEnterpriseMonthlyData } from '@/data/segments';
import { getTopCustomersByProfitability } from '@/data/customers';
import { formatCurrency, formatPercent } from '@/lib/formatters';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

export default function ExecutiveDashboard() {
  const kpis = getTotalKPIs();
  const monthlyData = getEnterpriseMonthlyData();
  const topCustomers = getTopCustomersByProfitability(10);

  const segmentChartData = SEGMENTS.map((s) => ({
    name: s.name.replace(' Banking', ''),
    revenue: s.revenue,
    netIncome: s.netIncome,
  }));

  const revenueByType = [
    { name: 'Interest Income', value: Math.round(kpis.revenue * 0.58) },
    { name: 'Fee & Commission', value: Math.round(kpis.revenue * 0.22) },
    { name: 'Investment Income', value: Math.round(kpis.revenue * 0.12) },
    { name: 'Other Income', value: Math.round(kpis.revenue * 0.08) },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Executive Dashboard</h2>
        <p className="text-muted-foreground">Enterprise-wide performance overview — FY 2024-25</p>
      </div>

      {/* KPI Cards */}
      <section className="space-y-4">
        <SectionHeader title="Key Metrics" description="Year-to-date performance indicators" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <KPICard title="Total Revenue" value={formatCurrency(kpis.revenue, true)} change="+8.2%" trend="up" trendPositive subtitle="vs last year" sparklineData={monthlyData.map((m) => m.revenue)} status="good" index={0} />
          <KPICard title="Net Income" value={formatCurrency(kpis.netIncome, true)} change="+12.5%" trend="up" trendPositive subtitle="vs last year" sparklineData={monthlyData.map((m) => m.netIncome)} status="good" index={1} />
          <KPICard title="RAROC" value={formatPercent(kpis.raroc)} change="+1.2%" trend="up" trendPositive sparklineData={monthlyData.map((m) => m.raroc)} gauge={{ value: kpis.raroc, max: 30, thresholds: [10, 15] }} status={kpis.raroc >= 15 ? 'good' : kpis.raroc >= 10 ? 'warning' : 'danger'} index={2} />
          <KPICard title="NIM" value={formatPercent(kpis.nim)} change="-0.05%" trend="down" trendPositive={false} sparklineData={monthlyData.map((m) => m.nim)} gauge={{ value: kpis.nim, max: 6, thresholds: [2, 3] }} status={kpis.nim >= 3 ? 'good' : kpis.nim >= 2 ? 'warning' : 'danger'} index={3} />
          <KPICard title="ROA" value={formatPercent(kpis.roa)} change="+0.08%" trend="up" trendPositive sparklineData={monthlyData.map((m) => m.roa)} gauge={{ value: kpis.roa, max: 3, thresholds: [0.5, 1] }} index={4} />
          <KPICard title="ROE" value={formatPercent(kpis.roe)} change="+0.95%" trend="up" trendPositive sparklineData={monthlyData.map((m) => m.roe)} gauge={{ value: kpis.roe, max: 20, thresholds: [8, 12] }} index={5} />
        </div>
      </section>

      {/* Revenue Analysis — 2/3 + 1/3 split */}
      <section className="space-y-4">
        <SectionHeader title="Revenue Analysis" />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-3">
            <RevenueChart title="Revenue & Net Income by Segment" data={segmentChartData} />
          </div>
          <div className="lg:col-span-2">
            <SegmentPie title="Revenue Mix by Type" data={revenueByType} />
          </div>
        </div>
      </section>

      {/* Profitability Trend — full width */}
      <section className="space-y-4">
        <SectionHeader title="Profitability Trend" description="12-month rolling view" />
        <TrendChart
          title="Profitability Trend (12 Months)"
          data={monthlyData}
          lines={[
            { key: 'revenue', name: 'Revenue', color: '#2563a0' },
            { key: 'netIncome', name: 'Net Income', color: '#0d7377' },
            { key: 'costOfFunds', name: 'Cost of Funds', color: '#b44554' },
          ]}
          yAxisLabel="₹ Millions"
        />
      </section>

      {/* Tables — Segment + Top Customers */}
      <section className="space-y-4">
        <SectionHeader title="Drill-Down" description="Segment performance & top relationships" />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Segment Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Segment</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">Net Income</TableHead>
                    <TableHead className="text-right">RAROC</TableHead>
                    <TableHead className="text-right">NIM</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SEGMENTS.map((seg) => (
                    <TableRow key={seg.id}>
                      <TableCell>
                        <Link href={`/dashboard/segment?segment=${seg.id}`} className="font-medium text-primary hover:underline">
                          {seg.name}
                        </Link>
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(seg.revenue, true)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(seg.netIncome, true)}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant={seg.raroc >= 15 ? 'default' : 'secondary'}>{formatPercent(seg.raroc)}</Badge>
                      </TableCell>
                      <TableCell className="text-right">{formatPercent(seg.nim)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle className="text-base">Top 10 Customers by Profitability</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Segment</TableHead>
                    <TableHead className="text-right">Net Income</TableHead>
                    <TableHead className="text-right">RAROC</TableHead>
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
                      <TableCell>
                        <Badge variant="outline" className="capitalize">{cust.segment}</Badge>
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(cust.netIncome, true)}</TableCell>
                      <TableCell className="text-right">{formatPercent(cust.raroc)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
