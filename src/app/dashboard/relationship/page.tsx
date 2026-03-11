'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { DashboardSkeleton } from '@/components/layout/dashboard-skeleton';
import { SectionHeader } from '@/components/layout/section-header';
import { InsightBanner } from '@/components/layout/insight-banner';
import { KPICard } from '@/components/charts/kpi-card';
import { SegmentPie } from '@/components/charts/segment-pie';
import { CUSTOMERS, getCustomer } from '@/data/customers';
import { getProduct } from '@/data/products';
import { getProductPerformance } from '@/data/product-performance';
import { formatCurrency, formatPercent } from '@/lib/formatters';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Link from 'next/link';

function RelationshipContent() {
  const searchParams = useSearchParams();
  const customerParam = searchParams.get('customer') || CUSTOMERS[0].id;
  const [selectedCustomer, setSelectedCustomer] = useState(customerParam);

  const customer = getCustomer(selectedCustomer) || CUSTOMERS[0];

  // Build product details for this customer
  const customerProducts = customer.products.map((pid) => {
    const product = getProduct(pid);
    const perf = getProductPerformance(pid);
    if (!product || !perf) return null;
    // Simulate customer-specific numbers as fraction of total
    const fraction = customer.totalRevenue / (perf.revenue || 1);
    return {
      id: pid,
      name: product.name,
      group: product.group,
      revenue: Math.round(perf.revenue * fraction * 10) / 10,
      costOfFunds: Math.round(perf.costOfFunds * fraction * 10) / 10,
      netIncome: Math.round(perf.netIncome * fraction * 10) / 10,
      rate: product.averageRate,
      volume: Math.round(perf.volume * fraction * 10) / 10,
    };
  }).filter(Boolean) as Array<{
    id: string; name: string; group: string; revenue: number;
    costOfFunds: number; netIncome: number; rate: number; volume: number;
  }>;

  const revenueByProduct = customerProducts.map((p) => ({
    name: p.name.length > 12 ? p.name.substring(0, 12) + '...' : p.name,
    value: p.revenue,
  }));

  // Generate relationship insights
  const profitMargin = customer.totalRevenue > 0 ? Math.round((customer.netIncome / customer.totalRevenue) * 100) : 0;
  const topProduct = customerProducts.length > 0 ? [...customerProducts].sort((a, b) => b.revenue - a.revenue)[0] : null;
  const relationshipYears = 2025 - customer.relationshipSince;
  const relInsights = [
    `${customer.name} — ${relationshipYears}-year ${customer.tier} relationship with ${customer.products.length} active products`,
    `Revenue ${formatCurrency(customer.totalRevenue, true)} with ${profitMargin}% profit margin; RAROC at ${formatPercent(customer.raroc)}`,
    topProduct ? `${topProduct.name} is the largest product at ${formatCurrency(topProduct.revenue, true)} revenue` : '',
    customer.raroc >= 15
      ? 'Above hurdle rate — strong value relationship'
      : 'Below 15% RAROC hurdle — explore cross-sell or repricing opportunities',
    customer.ecosystem?.consentStatus === 'granted'
      ? `Ecosystem wallet share: ${customer.ecosystem.walletSharePct.toFixed(0)}% — ${formatCurrency(customer.ecosystem.partnerBalance, true)} held at ${customer.ecosystem.partnerAccounts.length} partner bank(s)`
      : '',
  ].filter(Boolean);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Relationship Dashboard</h2>
          <p className="text-muted-foreground">Customer-level cross-product analysis</p>
        </div>
        <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
          <SelectTrigger className="w-72">
            <SelectValue placeholder="Select customer" />
          </SelectTrigger>
          <SelectContent>
            {CUSTOMERS.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.name} ({c.segment})</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <InsightBanner insights={relInsights} />

      {/* Customer Summary */}
      <section className="space-y-4">
        <SectionHeader title="Customer Profile" />
        <Card>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              <div>
                <p className="text-sm text-muted-foreground">Customer</p>
                <p className="text-lg font-bold">{customer.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Segment</p>
                <Badge variant="outline" className="capitalize mt-1">{customer.segment}</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Industry</p>
                <p className="font-medium">{customer.industry}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Tier</p>
                <Badge className="capitalize mt-1">{customer.tier}</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Relationship Since</p>
                <p className="font-medium">{customer.relationshipSince}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Products</p>
                <p className="font-medium">{customer.products.length} active</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <SectionHeader title="Financial Summary" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <KPICard title="Total Revenue" value={formatCurrency(customer.totalRevenue, true)} change="+6.2%" trend="up" trendPositive status="good" target={formatCurrency(Math.round(customer.totalRevenue * 1.1 * 10) / 10, true)} targetLabel="Target" index={0} />
          <KPICard title="Total Cost" value={formatCurrency(customer.totalCost, true)} status="warning" index={1} />
          <KPICard title="Net Income" value={formatCurrency(customer.netIncome, true)} change="+8.5%" trend="up" trendPositive status="good" index={2} />
          <KPICard title="RAROC" value={formatPercent(customer.raroc)} change="+0.5%" trend="up" trendPositive gauge={{ value: customer.raroc, max: 30, thresholds: [10, 15] }} status={customer.raroc >= 15 ? 'good' : customer.raroc >= 10 ? 'warning' : 'danger'} target="15.00%" targetLabel="Hurdle" index={3} />
        </div>
      </section>

      {/* Charts — 3/5 pie + 2/5 placeholder */}
      <section className="space-y-4">
        <SectionHeader title="Revenue Composition" />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-3">
            <SegmentPie title="Revenue by Product" data={revenueByProduct.slice(0, 6)} height={300} />
          </div>
          <div className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="text-base">Commitment vs Actual</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center h-[250px] text-muted-foreground">
                  <div className="text-center">
                    <p className="text-sm">Detailed commitment tracking available in Phase 2</p>
                    <Badge variant="outline" className="mt-2">Coming Soon</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeader title="Cross-Product Detail" description="Complete product-level breakdown" />
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Cross-Product Revenue Map</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Group</TableHead>
                  <TableHead className="text-right">Volume</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">Cost of Funds</TableHead>
                  <TableHead className="text-right">Net Income</TableHead>
                  <TableHead className="text-right">Rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customerProducts.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <Link href={`/dashboard/product-manager?product=${p.id}`} className="font-medium text-primary hover:underline">
                        {p.name}
                      </Link>
                    </TableCell>
                    <TableCell><Badge variant="outline" className="capitalize">{p.group.replace('-', ' ')}</Badge></TableCell>
                    <TableCell className="text-right">{formatCurrency(p.volume, true)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(p.revenue, true)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(p.costOfFunds, true)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(p.netIncome, true)}</TableCell>
                    <TableCell className="text-right">{p.rate > 0 ? formatPercent(p.rate) : '-'}</TableCell>
                  </TableRow>
                ))}
                <TableRow className="font-bold">
                  <TableCell colSpan={3}>Total</TableCell>
                  <TableCell className="text-right">{formatCurrency(customer.totalRevenue, true)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(customer.totalCost, true)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(customer.netIncome, true)}</TableCell>
                  <TableCell />
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>

      {/* Open Banking — Ecosystem View */}
      {customer.ecosystem && customer.ecosystem.consentStatus === 'granted' && customer.ecosystem.partnerAccounts.length > 0 && (
        <section className="space-y-4">
          <SectionHeader
            title="Ecosystem View"
            description="Cross-bank relationship intelligence via Account Aggregation"
          />

          {/* Ecosystem KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KPICard
              title="Internal Balance"
              value={formatCurrency(customer.ecosystem.internalBalance, true)}
              status="good"
              index={0}
            />
            <KPICard
              title="Partner Bank Balance"
              value={formatCurrency(customer.ecosystem.partnerBalance, true)}
              status="warning"
              index={1}
            />
            <KPICard
              title="Ecosystem Total"
              value={formatCurrency(customer.ecosystem.ecosystemBalance, true)}
              status="good"
              index={2}
            />
            <KPICard
              title="Our Wallet Share"
              value={formatPercent(customer.ecosystem.walletSharePct)}
              gauge={{ value: customer.ecosystem.walletSharePct, max: 100, thresholds: [30, 60] }}
              status={customer.ecosystem.walletSharePct >= 60 ? 'good' : customer.ecosystem.walletSharePct >= 40 ? 'warning' : 'danger'}
              index={3}
            />
          </div>

          {/* Partner Accounts Table */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Partner Bank Accounts</CardTitle>
                <Badge variant="outline" className="text-xs">
                  via Account Aggregator
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Partner Bank</TableHead>
                    <TableHead>Account Type</TableHead>
                    <TableHead className="text-right">Current Balance</TableHead>
                    <TableHead className="text-right">Avg Balance</TableHead>
                    <TableHead className="text-right">Last Synced</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customer.ecosystem.partnerAccounts.map((pa) => (
                    <TableRow key={pa.id}>
                      <TableCell className="font-medium">{pa.partnerBank}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="uppercase text-xs">{pa.accountType}</Badge>
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(pa.balance, true)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(pa.avgBalance, true)}</TableCell>
                      <TableCell className="text-right text-muted-foreground text-sm">{pa.lastSynced}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="font-bold">
                    <TableCell colSpan={2}>Total Partner Balance</TableCell>
                    <TableCell className="text-right">{formatCurrency(customer.ecosystem.partnerBalance, true)}</TableCell>
                    <TableCell colSpan={2} />
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Consolidation Insight — Actionable */}
          {customer.ecosystem.consolidationOpportunity > 0 && (() => {
            const eco = customer.ecosystem!;
            // Find the largest partner CASA/TD account (most likely consolidation target)
            const targetAccount = [...eco.partnerAccounts]
              .filter(a => a.accountType === 'casa' || a.accountType === 'td')
              .sort((a, b) => b.balance - a.balance)[0] || eco.partnerAccounts[0];
            // Find the customer's primary lending product (term-loan > wcl > overdraft)
            const lendingProduct = customerProducts.find(p => p.id === 'term-loan')
              || customerProducts.find(p => p.id === 'wcl')
              || customerProducts.find(p => p.id === 'overdraft');
            // Calculate metrics
            const newWalletShare = Math.round(((eco.internalBalance + eco.consolidationOpportunity) / eco.ecosystemBalance) * 100);
            const currentSpreadBps = lendingProduct ? Math.round((lendingProduct.rate - 8.5) * 100) : 200; // assume MCLR 8.5%
            const cofReductionBps = Math.round((eco.consolidationOpportunity / eco.internalBalance) * 30); // ~30bps per deposit ratio
            const newSpreadBps = currentSpreadBps - cofReductionBps;
            const currentRaroc = customer.raroc;
            const rarocImprovement = Math.round((cofReductionBps / currentSpreadBps) * currentRaroc * 10) / 10;
            const newRaroc = Math.round((currentRaroc + rarocImprovement) * 10) / 10;

            return (
              <Card className="border-l-4 border-l-blue-500 bg-blue-50/50 dark:bg-blue-950/20">
                <CardContent className="p-5">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">💡</span>
                      <p className="font-bold text-sm">Consolidation Opportunity: {formatCurrency(eco.consolidationOpportunity, true)} from {targetAccount.partnerBank} ({targetAccount.accountType.toUpperCase()})</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="rounded-lg bg-white/60 dark:bg-white/5 p-3 border">
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Wallet Share Impact</p>
                        <p className="text-lg font-bold mt-1">
                          <span className="text-orange-600">{eco.walletSharePct.toFixed(0)}%</span>
                          <span className="text-muted-foreground mx-2">→</span>
                          <span className="text-green-600">{newWalletShare}%</span>
                        </p>
                      </div>
                      {lendingProduct && (
                        <div className="rounded-lg bg-white/60 dark:bg-white/5 p-3 border">
                          <p className="text-xs text-muted-foreground uppercase tracking-wide">Pricing Adjustment</p>
                          <p className="text-lg font-bold mt-1">
                            <span className="text-orange-600">MCLR+{currentSpreadBps}bps</span>
                            <span className="text-muted-foreground mx-2">→</span>
                            <span className="text-green-600">MCLR+{newSpreadBps}bps</span>
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">on {lendingProduct.name} ({formatCurrency(lendingProduct.volume, true)})</p>
                        </div>
                      )}
                      <div className="rounded-lg bg-white/60 dark:bg-white/5 p-3 border">
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">RAROC Impact</p>
                        <p className="text-lg font-bold mt-1">
                          <span className="text-orange-600">{currentRaroc}%</span>
                          <span className="text-muted-foreground mx-2">→</span>
                          <span className="text-green-600">{newRaroc}%</span>
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">CoF reduction: ~{cofReductionBps}bps</p>
                      </div>
                    </div>

                    <div className="rounded-lg bg-green-50/80 dark:bg-green-950/20 border border-green-200 dark:border-green-800 p-3">
                      <p className="text-xs font-bold text-green-800 dark:text-green-300 uppercase tracking-wide mb-1">Suggested RM Action</p>
                      <p className="text-sm text-green-900 dark:text-green-200">
                        Propose {targetAccount.accountType.toUpperCase()} transfer from {targetAccount.partnerBank} ({formatCurrency(targetAccount.balance, true)}) with matching interest rate + fee waiver on first year.
                        {lendingProduct && <> Offer rate reduction to MCLR+{newSpreadBps}bps on {lendingProduct.name} as consolidation incentive.</>}
                        {' '}Present as part of next quarterly pricing review.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })()}
        </section>
      )}

      {/* Consent Status — show for revoked/pending */}
      {customer.ecosystem && customer.ecosystem.consentStatus !== 'granted' && (
        <section className="space-y-4">
          <SectionHeader title="Ecosystem View" description="Cross-bank relationship intelligence" />
          <Card className="border-dashed">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground text-sm">
                {customer.ecosystem.consentStatus === 'pending'
                  ? '⏳ Consent pending — customer has not yet authorized account aggregation data sharing.'
                  : '🔒 Consent revoked — customer has declined third-party data sharing. Ecosystem data unavailable.'}
              </p>
              <Badge variant="outline" className="mt-2 capitalize">{customer.ecosystem.consentStatus}</Badge>
            </CardContent>
          </Card>
        </section>
      )}
    </div>
  );
}

export default function RelationshipDashboard() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <RelationshipContent />
    </Suspense>
  );
}
