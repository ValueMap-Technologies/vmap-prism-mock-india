'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { DashboardSkeleton } from '@/components/layout/dashboard-skeleton';
import { SectionHeader } from '@/components/layout/section-header';
import { InsightBanner } from '@/components/layout/insight-banner';
import { MetricCell } from '@/components/ui/metric-cell';
import { KPICard } from '@/components/charts/kpi-card';
import { TrendChart } from '@/components/charts/trend-chart';
import { ProfitabilityWaterfall } from '@/components/charts/profitability-chart';
import { SankeyChart } from '@/components/charts/sankey-chart';
import { PRODUCTS, getProduct } from '@/data/products';
import { getProductPerformance, PRODUCT_PERFORMANCE } from '@/data/product-performance';
import { CUSTOMERS } from '@/data/customers';
import { formatCurrency, formatPercent } from '@/lib/formatters';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Link from 'next/link';

function ProductManagerContent() {
  const searchParams = useSearchParams();
  const productParam = searchParams.get('product') || 'wcl';
  const [selectedProduct, setSelectedProduct] = useState(productParam);

  const product = getProduct(selectedProduct);
  const perf = getProductPerformance(selectedProduct);

  if (!product || !perf) {
    return <div>Product not found</div>;
  }

  // Find customers who use this product
  const productCustomers = CUSTOMERS.filter((c) => c.products.includes(selectedProduct))
    .sort((a, b) => b.totalRevenue - a.totalRevenue);

  // Generate product insights
  const spreadBps = Math.round((product.averageRate - product.benchmarkRate) * 100);
  const costOfFundsRatio = Math.round((perf.costOfFunds / perf.revenue) * 100);
  const prodInsights = [
    `${product.name} generating ${formatCurrency(perf.revenue, true)} revenue with ${formatPercent(perf.yield)} yield`,
    spreadBps >= 0
      ? `Priced ${spreadBps} bps above benchmark — healthy spread positioning`
      : `Priced ${Math.abs(spreadBps)} bps below benchmark — review pricing strategy`,
    `Cost of funds at ${costOfFundsRatio}% of revenue; RAROC at ${formatPercent(perf.raroc)}`,
    `${productCustomers.length} customers using this product across ${product.segments.length} segments`,
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Product Dashboard</h2>
          <p className="text-muted-foreground">{product.name} — Deep Dive (Layer 1)</p>
        </div>
        <Select value={selectedProduct} onValueChange={setSelectedProduct}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Select product" />
          </SelectTrigger>
          <SelectContent>
            {PRODUCTS.map((p) => (
              <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <InsightBanner insights={prodInsights} />

      <section className="space-y-4">
        <SectionHeader title="Key Metrics" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <KPICard title="Revenue" value={formatCurrency(perf.revenue, true)} change="+5.8%" trend="up" trendPositive status="good" target={formatCurrency(Math.round(perf.revenue * 1.06), true)} targetLabel="Budget" index={0} />
          <KPICard title="Net Income" value={formatCurrency(perf.netIncome, true)} change="+8.1%" trend="up" trendPositive status="good" target={formatCurrency(Math.round(perf.netIncome * 1.05), true)} targetLabel="Budget" index={1} />
          <KPICard title="Volume" value={formatCurrency(perf.volume, true)} subtitle="outstanding" status="good" index={2} />
          <KPICard title="Yield" value={formatPercent(perf.yield)} change="+15 bps" trend="up" trendPositive gauge={{ value: perf.yield, max: 16, thresholds: [6, 9] }} status={perf.yield >= 9 ? 'good' : perf.yield >= 6 ? 'warning' : 'danger'} target={formatPercent(product.benchmarkRate)} targetLabel="Benchmark" index={3} />
          <KPICard title="RAROC" value={formatPercent(perf.raroc)} gauge={{ value: perf.raroc, max: 30, thresholds: [10, 15] }} status={perf.raroc >= 15 ? 'good' : perf.raroc >= 10 ? 'warning' : 'danger'} target="15.00%" targetLabel="Hurdle" index={4} />
          <KPICard title="Utilization" value={formatPercent(product.utilizationRate)} gauge={{ value: product.utilizationRate, max: 100, thresholds: [50, 75] }} status={product.utilizationRate >= 75 ? 'good' : product.utilizationRate >= 50 ? 'warning' : 'danger'} target="75.00%" index={5} />
        </div>
      </section>

      {/* Charts — 2/5 waterfall + 3/5 trend */}
      <section className="space-y-4">
        <SectionHeader title="Profitability Analysis" />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2">
            <ProfitabilityWaterfall
              title="Profitability Waterfall"
              revenue={perf.revenue}
              costOfFunds={perf.costOfFunds}
              operatingCost={perf.operatingCost}
              riskCost={perf.riskCost}
              netIncome={perf.netIncome}
            />
          </div>
          <div className="lg:col-span-3">
            <TrendChart
              title="Revenue & Profitability Trend"
              data={perf.monthlyData}
              lines={[
                { key: 'revenue', name: 'Revenue', color: '#2563a0' },
                { key: 'netIncome', name: 'Net Income', color: '#0d7377' },
              ]}
              yAxisLabel="₹ Millions"
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeader title="Revenue Flow" description="How revenue converts to net income" />
        <SankeyChart
          title={`${product.name} — Revenue Flow`}
          revenue={perf.revenue}
          costOfFunds={perf.costOfFunds}
          operatingCost={perf.operatingCost}
          riskCost={perf.riskCost}
          netIncome={perf.netIncome}
          height={280}
        />
      </section>

      <section className="space-y-4">
        <SectionHeader title="Pricing" description="Rate analysis & positioning" />
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pricing Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-sm text-muted-foreground">Average Rate</p>
                <p className="text-xl font-bold">{formatPercent(product.averageRate)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Benchmark Rate</p>
                <p className="text-xl font-bold">{formatPercent(product.benchmarkRate)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Spread vs Benchmark</p>
                <p className="text-xl font-bold">
                  <Badge variant={product.averageRate >= product.benchmarkRate ? 'default' : 'destructive'}>
                    {((product.averageRate - product.benchmarkRate) * 100).toFixed(0)} bps
                  </Badge>
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Segments Served</p>
                <div className="flex gap-1 mt-1 flex-wrap">
                  {product.segments.map((s) => (
                    <Badge key={s} variant="outline" className="capitalize">{s}</Badge>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <SectionHeader title="Customer Distribution" />
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Customers Using {product.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Segment</TableHead>
                  <TableHead>Tier</TableHead>
                  <TableHead className="text-right">Total Revenue</TableHead>
                  <TableHead className="text-right">Net Income</TableHead>
                  <TableHead className="text-right">RAROC</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {productCustomers.slice(0, 15).map((cust) => (
                  <TableRow key={cust.id}>
                    <TableCell>
                      <Link href={`/dashboard/relationship?customer=${cust.id}`} className="font-medium text-primary hover:underline">
                        {cust.name}
                      </Link>
                    </TableCell>
                    <TableCell><Badge variant="outline" className="capitalize">{cust.segment}</Badge></TableCell>
                    <TableCell><Badge variant="outline" className="capitalize">{cust.tier}</Badge></TableCell>
                    <TableCell className="text-right">{formatCurrency(cust.totalRevenue, true)}</TableCell>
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
      </section>
    </div>
  );
}

export default function ProductManagerDashboard() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <ProductManagerContent />
    </Suspense>
  );
}
