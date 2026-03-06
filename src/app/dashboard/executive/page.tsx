'use client';

import { KPICard } from '@/components/charts/kpi-card';
import { RevenueChart } from '@/components/charts/revenue-chart';
import { TrendChart } from '@/components/charts/trend-chart';
import { SegmentPie } from '@/components/charts/segment-pie';
import { SankeyChart } from '@/components/charts/sankey-chart';
import { TreemapChart } from '@/components/charts/treemap-chart';
import { HeatmapChart } from '@/components/charts/heatmap-chart';
import { RadarChart } from '@/components/charts/radar-chart';
import { SectionHeader } from '@/components/layout/section-header';
import { InsightBanner } from '@/components/layout/insight-banner';
import { MetricCell } from '@/components/ui/metric-cell';
import { SEGMENTS, getTotalKPIs, getEnterpriseMonthlyData } from '@/data/segments';
import { PRODUCT_GROUPS } from '@/data/products';
import { getGroupAggregatedKPIs } from '@/data/product-performance';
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

  // Treemap data: product groups with individual products as children
  const treemapData = PRODUCT_GROUPS.map((group) => {
    const groupKpis = getGroupAggregatedKPIs(group.id);
    return {
      name: group.name,
      value: Math.round(groupKpis.revenue),
    };
  });

  // Heatmap: Segments (y) × Metrics (x)
  const heatmapMetrics = ['RAROC', 'NIM', 'ROA', 'ROE'];
  const heatmapSegments = SEGMENTS.map((s) => s.name.replace(' Banking', ''));
  const heatmapData: [number, number, number][] = [];
  SEGMENTS.forEach((seg, yi) => {
    heatmapData.push([0, yi, seg.raroc]);
    heatmapData.push([1, yi, seg.nim]);
    heatmapData.push([2, yi, seg.roa]);
    heatmapData.push([3, yi, seg.roe]);
  });

  // Radar: compare all segments
  const radarIndicators = [
    { name: 'Revenue', max: 2000 },
    { name: 'RAROC', max: 35 },
    { name: 'NIM', max: 6 },
    { name: 'ROE', max: 30 },
    { name: 'Customers', max: 20 },
  ];
  const radarSeries = SEGMENTS.map((seg) => ({
    name: seg.name.replace(' Banking', ''),
    values: [seg.revenue, seg.raroc, seg.nim, seg.roe, seg.customerCount],
  }));

  // Generate executive insights
  const topSegment = [...SEGMENTS].sort((a, b) => b.revenue - a.revenue)[0];
  const bestRarocSegment = [...SEGMENTS].sort((a, b) => b.raroc - a.raroc)[0];
  const topCust = topCustomers[0];
  const costRatio = Math.round((kpis.costOfFunds / kpis.revenue) * 100);
  const insights = [
    `Revenue up 8.2% YoY to ${formatCurrency(kpis.revenue, true)}, driven by ${topSegment.name} (${formatCurrency(topSegment.revenue, true)})`,
    `${bestRarocSegment.name.replace(' Banking', '')} leads RAROC at ${formatPercent(bestRarocSegment.raroc)} — strongest risk-adjusted returns`,
    `NIM under mild pressure at ${formatPercent(kpis.nim)} (-5 bps); cost of funds at ${costRatio}% of revenue`,
    `Top relationship ${topCust.name} contributing ${formatCurrency(topCust.netIncome, true)} net income`,
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Executive Dashboard</h2>
        <p className="text-muted-foreground">Enterprise-wide performance overview — FY 2024-25</p>
      </div>

      <InsightBanner insights={insights} />

      {/* KPI Cards */}
      <section className="space-y-4">
        <SectionHeader title="Key Metrics" description="Year-to-date performance indicators" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <KPICard title="Total Revenue" value={formatCurrency(kpis.revenue, true)} change="+8.2%" trend="up" trendPositive subtitle="vs last year" sparklineData={monthlyData.map((m) => m.revenue)} status="good" target="₹2.8B" targetLabel="Budget" index={0} />
          <KPICard title="Net Income" value={formatCurrency(kpis.netIncome, true)} change="+12.5%" trend="up" trendPositive subtitle="vs last year" sparklineData={monthlyData.map((m) => m.netIncome)} status="good" target="₹580.0M" targetLabel="Budget" index={1} />
          <KPICard title="RAROC" value={formatPercent(kpis.raroc)} change="+1.2%" trend="up" trendPositive sparklineData={monthlyData.map((m) => m.raroc)} gauge={{ value: kpis.raroc, max: 30, thresholds: [10, 15] }} status={kpis.raroc >= 15 ? 'good' : kpis.raroc >= 10 ? 'warning' : 'danger'} target="15.00%" index={2} />
          <KPICard title="NIM" value={formatPercent(kpis.nim)} change="-0.05%" trend="down" trendPositive={false} sparklineData={monthlyData.map((m) => m.nim)} gauge={{ value: kpis.nim, max: 6, thresholds: [2, 3] }} status={kpis.nim >= 3 ? 'good' : kpis.nim >= 2 ? 'warning' : 'danger'} target="3.50%" index={3} />
          <KPICard title="ROA" value={formatPercent(kpis.roa)} change="+0.08%" trend="up" trendPositive sparklineData={monthlyData.map((m) => m.roa)} gauge={{ value: kpis.roa, max: 3, thresholds: [0.5, 1] }} status={kpis.roa >= 1 ? 'good' : kpis.roa >= 0.5 ? 'warning' : 'danger'} target="1.50%" index={4} />
          <KPICard title="ROE" value={formatPercent(kpis.roe)} change="+0.95%" trend="up" trendPositive sparklineData={monthlyData.map((m) => m.roe)} gauge={{ value: kpis.roe, max: 20, thresholds: [8, 12] }} status={kpis.roe >= 12 ? 'good' : kpis.roe >= 8 ? 'warning' : 'danger'} target="14.00%" index={5} />
        </div>
      </section>

      {/* Revenue Analysis */}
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

      {/* Revenue Flow + Portfolio Composition */}
      <section className="space-y-4">
        <SectionHeader title="Revenue Flow & Portfolio" description="Where the money goes and where it comes from" />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-3">
            <SankeyChart
              title="Revenue Flow (Sankey)"
              revenue={kpis.revenue}
              costOfFunds={kpis.costOfFunds}
              operatingCost={kpis.operatingCost}
              riskCost={kpis.riskCost}
              netIncome={kpis.netIncome}
            />
          </div>
          <div className="lg:col-span-2">
            <TreemapChart title="Portfolio Composition by Revenue" data={treemapData} />
          </div>
        </div>
      </section>

      {/* Profitability Trend */}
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

      {/* Heatmap + Radar */}
      <section className="space-y-4">
        <SectionHeader title="Segment Comparison" description="Multi-dimensional profitability analysis" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <HeatmapChart
            title="Segment × Metric Profitability"
            xLabels={heatmapMetrics}
            yLabels={heatmapSegments}
            data={heatmapData}
          />
          <RadarChart
            title="Segment Profile Comparison"
            indicators={radarIndicators}
            series={radarSeries}
          />
        </div>
      </section>

      {/* Tables */}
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
                        <MetricCell value={seg.raroc} formatted={formatPercent(seg.raroc)} thresholds={[10, 15]} />
                      </TableCell>
                      <TableCell className="text-right">
                        <MetricCell value={seg.nim} formatted={formatPercent(seg.nim)} thresholds={[2, 3]} />
                      </TableCell>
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
                      <TableCell className="text-right">
                        <MetricCell value={cust.raroc} formatted={formatPercent(cust.raroc)} thresholds={[10, 15]} />
                      </TableCell>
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
