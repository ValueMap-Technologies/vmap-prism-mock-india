'use client';

import { useState, useMemo } from 'react';
import { SectionHeader } from '@/components/layout/section-header';
import { CUSTOMERS } from '@/data/customers';
import { PRICING_DATA } from '@/data/pricing';
import { formatCurrency, formatPercent } from '@/lib/formatters';
import { CHART_COLORS } from '@/lib/chart-theme';
import { useChartTheme } from '@/hooks/use-chart-theme';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ContextBar } from '@/components/layout/context-bar';
import { PAGE_CONTEXT } from '@/config/context-questions';
import { getPriceSensitivityBadgeVariant } from '@/lib/badge-helpers';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

export default function DynamicPricingPage() {
  const t = useChartTheme();
  const [selectedClient, setSelectedClient] = useState(CUSTOMERS[0].id);
  const [minSpread, setMinSpread] = useState(150); // bps
  const [maxConcession, setMaxConcession] = useState(50); // bps
  const [minNIM, setMinNIM] = useState(250); // bps

  const client = CUSTOMERS.find((c) => c.id === selectedClient)!;

  // Price sensitivity scoring
  const sensitivityScores = useMemo(() => {
    return CUSTOMERS.map((c) => {
      const score = c.priceSensitivity === 'highly-sensitive' ? 85 :
                    c.priceSensitivity === 'moderate' ? 55 : 25;
      return {
        id: c.id,
        name: c.name,
        industry: c.industry,
        sensitivity: c.priceSensitivity,
        score,
        churnProb: c.churnProbability,
        tier: c.tier,
      };
    }).sort((a, b) => b.score - a.score);
  }, []);

  // Competitor rate estimation using ecosystem data
  const competitorEstimates = useMemo(() => {
    return CUSTOMERS.filter((c) => c.ecosystem && c.ecosystem.partnerAccounts.length > 0).map((c) => {
      const eco = c.ecosystem!;
      const partnerBanks = eco.partnerAccounts.map((a) => a.partnerBank);
      const uniqueBanks = [...new Set(partnerBanks)];
      // Estimate competitor rates based on wallet share
      const estimatedCompetitorRate = 10.0 + (1 - eco.walletSharePct / 100) * 1.5; // higher wallet share = lower competitor advantage
      return {
        clientName: c.name,
        clientId: c.id,
        partnerBanks: uniqueBanks,
        walletShare: eco.walletSharePct,
        ourBalance: eco.internalBalance,
        partnerBalance: eco.partnerBalance,
        estimatedCompetitorRate: Math.round(estimatedCompetitorRate * 100) / 100,
        consolidationOpportunity: eco.consolidationOpportunity,
      };
    }).slice(0, 12);
  }, []);

  // Price optimiser
  const clientHolding = client.productHoldings.find((h) => ['TL', 'CC', 'OD'].includes(h.productId));
  const currentRate = clientHolding?.rate || 10.5;
  const currentVolume = clientHolding?.volume || 10;
  const benchmark = 8.35; // 1Y MCLR

  const currentSpread = (currentRate - benchmark) * 100; // bps
  const maxConcessionRate = maxConcession / 100;
  const minSpreadRate = minSpread / 100;
  const minNIMRate = minNIM / 100;

  // Optimal rate: balance between retention and profitability
  const floorRate = benchmark + minSpreadRate;
  const concessionLimit = currentRate - maxConcessionRate;
  const optimisedRate = Math.max(floorRate, concessionLimit);
  const spreadAfterOptimisation = (optimisedRate - benchmark) * 100;

  // Revenue impact
  const currentRevenue = currentRate / 100 * currentVolume;
  const optimisedRevenue = optimisedRate / 100 * currentVolume;
  const revenueImpact = optimisedRevenue - currentRevenue;

  // Elasticity-adjusted volume (if rate goes down, volume may go up for sensitive clients)
  const elasticity = client.priceSensitivity === 'highly-sensitive' ? 1.5 :
                     client.priceSensitivity === 'moderate' ? 1.0 : 0.5;
  const rateChangePct = (optimisedRate - currentRate) / currentRate;
  const volumeAdjustment = -rateChangePct * elasticity;
  const adjustedVolume = currentVolume * (1 + volumeAdjustment);
  const adjustedRevenue = optimisedRate / 100 * adjustedVolume;
  const netRevenueImpact = adjustedRevenue - currentRevenue;

  const optimiserBarOption: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: t.tooltip.backgroundColor,
      borderColor: t.tooltip.borderColor,
      textStyle: t.tooltip.textStyle,
    },
    grid: { top: 20, left: 10, right: 16, bottom: 10, containLabel: true },
    xAxis: {
      type: 'category',
      data: ['Current Rate', 'Optimised Rate', 'Floor Rate'],
      axisLine: { lineStyle: { color: t.axisLine.color } },
      axisTick: { show: false },
      axisLabel: { color: t.axisLabel.color },
    },
    yAxis: {
      type: 'value',
      name: 'Rate (%)',
      min: 7,
      nameTextStyle: { color: t.axisLabel.color },
      axisLine: { show: false },
      splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
      axisLabel: { color: t.axisLabel.color, formatter: '{value}%' },
    },
    series: [{
      type: 'bar',
      barWidth: '40%',
      itemStyle: { borderRadius: [6, 6, 0, 0] },
      label: { show: true, position: 'top', formatter: '{c}%', fontWeight: 600, color: t.labelColor },
      data: [
        { value: Math.round(currentRate * 100) / 100, itemStyle: { color: CHART_COLORS.blue.base } },
        { value: Math.round(optimisedRate * 100) / 100, itemStyle: { color: CHART_COLORS.teal.base } },
        { value: Math.round(floorRate * 100) / 100, itemStyle: { color: CHART_COLORS.rose.base } },
      ],
    }],
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Dynamic Pricing</h2>
        <p className="text-muted-foreground">Price sensitivity, competitor analysis, and rate optimisation</p>
      </div>

      <ContextBar question={PAGE_CONTEXT['/dashboard/product-manager/dynamic-pricing'].question} />

      {/* Price Sensitivity Scoring */}
      <section className="space-y-4">
        <SectionHeader title="Price Sensitivity Scoring" />
        <Card>
          <CardContent className="pt-6">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Industry</TableHead>
                    <TableHead>Tier</TableHead>
                    <TableHead>Sensitivity</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                    <TableHead className="text-right">Churn Probability</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sensitivityScores.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium">{s.name}</TableCell>
                      <TableCell className="text-sm">{s.industry}</TableCell>
                      <TableCell><Badge variant="outline" className="capitalize">{s.tier}</Badge></TableCell>
                      <TableCell>
                        <Badge variant={getPriceSensitivityBadgeVariant(s.sensitivity)}>
                          {s.sensitivity}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="w-16 h-2 rounded-full bg-muted overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                s.score >= 70 ? 'bg-rose-500' : s.score >= 40 ? 'bg-amber-500' : 'bg-teal-500'
                              }`}
                              style={{ width: `${s.score}%` }}
                            />
                          </div>
                          <span className="text-sm tabular-nums">{s.score}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {(s.churnProb * 100).toFixed(1)}%
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Competitor Rate Estimation */}
      <section className="space-y-4">
        <SectionHeader title="Competitor Rate Estimation" description="Based on Account Aggregator ecosystem data" />
        <Card>
          <CardContent className="pt-6">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Partner Banks</TableHead>
                    <TableHead className="text-right">Wallet Share</TableHead>
                    <TableHead className="text-right">Our Balance</TableHead>
                    <TableHead className="text-right">Partner Balance</TableHead>
                    <TableHead className="text-right">Est. Competitor Rate</TableHead>
                    <TableHead className="text-right">Consolidation Opp.</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {competitorEstimates.map((c) => (
                    <TableRow key={c.clientId}>
                      <TableCell className="font-medium">{c.clientName}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {c.partnerBanks.map((b) => (
                            <Badge key={b} variant="outline" className="text-[10px]">{b}</Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{c.walletShare}%</TableCell>
                      <TableCell className="text-right tabular-nums">₹{c.ourBalance.toFixed(1)}Cr</TableCell>
                      <TableCell className="text-right tabular-nums">₹{c.partnerBalance.toFixed(1)}Cr</TableCell>
                      <TableCell className="text-right tabular-nums">{formatPercent(c.estimatedCompetitorRate)}</TableCell>
                      <TableCell className="text-right tabular-nums font-semibold text-teal-700 dark:text-teal-400">
                        ₹{c.consolidationOpportunity.toFixed(1)}Cr
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Price Optimiser */}
      <section className="space-y-4">
        <SectionHeader title="Price Optimiser with Guardrails" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Controls */}
          <Card>
            <CardHeader><CardTitle className="text-base">Optimiser Controls</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="text-sm font-medium">Select Client</Label>
                <Select value={selectedClient} onValueChange={setSelectedClient}>
                  <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CUSTOMERS.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div>
                <div className="flex justify-between mb-2">
                  <Label className="text-sm font-medium">Min Spread over MCLR</Label>
                  <span className="text-sm font-mono">{minSpread} bps</span>
                </div>
                <Slider value={[minSpread]} onValueChange={(v) => setMinSpread(v[0])} min={50} max={300} step={10} />
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <Label className="text-sm font-medium">Max Concession</Label>
                  <span className="text-sm font-mono">{maxConcession} bps</span>
                </div>
                <Slider value={[maxConcession]} onValueChange={(v) => setMaxConcession(v[0])} min={0} max={100} step={5} />
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <Label className="text-sm font-medium">Min NIM Target</Label>
                  <span className="text-sm font-mono">{minNIM} bps</span>
                </div>
                <Slider value={[minNIM]} onValueChange={(v) => setMinNIM(v[0])} min={100} max={500} step={10} />
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle className="text-base">Optimised Recommendation - {client.name}</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-3 rounded-lg bg-muted/50 border">
                  <p className="text-xs text-muted-foreground">Current Rate</p>
                  <p className="text-lg font-bold">{formatPercent(currentRate)}</p>
                </div>
                <div className="p-3 rounded-lg bg-teal-500/5 border border-teal-500/20">
                  <p className="text-xs text-muted-foreground">Optimised Rate</p>
                  <p className="text-lg font-bold text-teal-700 dark:text-teal-400">{formatPercent(optimisedRate)}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50 border">
                  <p className="text-xs text-muted-foreground">Current Spread</p>
                  <p className="text-lg font-bold">{Math.round(currentSpread)} bps</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50 border">
                  <p className="text-xs text-muted-foreground">New Spread</p>
                  <p className="text-lg font-bold">{Math.round(spreadAfterOptimisation)} bps</p>
                </div>
              </div>

              <ReactECharts option={optimiserBarOption} style={{ height: 220 }} notMerge lazyUpdate />

              <div className="p-4 rounded-lg bg-muted/50 border space-y-2">
                <p className="text-sm font-semibold">Revenue Impact Preview</p>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Static Revenue Impact</p>
                    <p className={`font-bold ${revenueImpact >= 0 ? 'text-teal-700 dark:text-teal-400' : 'text-rose-700 dark:text-rose-400'}`}>
                      {revenueImpact >= 0 ? '+' : ''}₹{(revenueImpact * 100).toFixed(1)}L
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Elasticity-Adjusted Impact</p>
                    <p className={`font-bold ${netRevenueImpact >= 0 ? 'text-teal-700 dark:text-teal-400' : 'text-rose-700 dark:text-rose-400'}`}>
                      {netRevenueImpact >= 0 ? '+' : ''}₹{(netRevenueImpact * 100).toFixed(1)}L
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Client Sensitivity</p>
                    <Badge variant={getPriceSensitivityBadgeVariant(client.priceSensitivity)}>
                      {client.priceSensitivity}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
