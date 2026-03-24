'use client';

import { useMemo, useState } from 'react';
import { SectionHeader } from '@/components/layout/section-header';
import { PRICING_DATA } from '@/data/pricing';
import { CUSTOMERS } from '@/data/customers';
import { formatPercent } from '@/lib/formatters';
import { CHART_COLORS, SERIES_PALETTE } from '@/lib/chart-theme';
import { useChartTheme } from '@/hooks/use-chart-theme';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ContextBar } from '@/components/layout/context-bar';
import { PAGE_CONTEXT } from '@/config/context-questions';
import { InsightCaption } from '@/components/charts/insight-caption';
import { getPriceSensitivityBadgeVariant } from '@/lib/badge-helpers';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

export default function PricingDashboardPage() {
  const t = useChartTheme();
  const [productFilter, setProductFilter] = useState<string>('all');

  const { mclrHistory, repoRate, clientSpreads } = PRICING_DATA;

  // MCLR & Repo history chart
  const mclrDates = mclrHistory.map((m) => m.date.slice(0, 7));
  const repoDates = repoRate.map((r) => r.date.slice(0, 7));
  const allDates = [...new Set([...mclrDates, ...repoDates])].sort();

  const mclrRepoOption: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: t.tooltip.backgroundColor,
      borderColor: t.tooltip.borderColor,
      textStyle: t.tooltip.textStyle,
    },
    legend: {
      bottom: 0,
      textStyle: { color: t.legend.color, fontSize: 11 },
      itemWidth: 16,
      itemHeight: 3,
    },
    grid: { top: 30, left: 10, right: 16, bottom: 50, containLabel: true },
    xAxis: {
      type: 'category',
      data: mclrHistory.map((m) => m.date.slice(0, 7)),
      axisLine: { lineStyle: { color: t.axisLine.color } },
      axisTick: { show: false },
      axisLabel: { color: t.axisLabel.color, fontSize: 10, rotate: 30 },
      boundaryGap: false,
    },
    yAxis: {
      type: 'value',
      name: 'Rate (%)',
      nameTextStyle: { color: t.axisLabel.color, fontSize: 11 },
      min: 5,
      max: 9,
      axisLine: { show: false },
      splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
      axisLabel: { color: t.axisLabel.color, formatter: '{value}%' },
    },
    series: [
      {
        name: '1-Year MCLR',
        type: 'line',
        smooth: true,
        data: mclrHistory.map((m) => m.oneYear),
        lineStyle: { width: 2.5, color: CHART_COLORS.blue.base },
        itemStyle: { color: CHART_COLORS.blue.base },
        showSymbol: false,
      },
      {
        name: '6-Month MCLR',
        type: 'line',
        smooth: true,
        data: mclrHistory.map((m) => m.sixMonth),
        lineStyle: { width: 2, color: CHART_COLORS.teal.base },
        itemStyle: { color: CHART_COLORS.teal.base },
        showSymbol: false,
      },
      {
        name: 'Overnight MCLR',
        type: 'line',
        smooth: true,
        data: mclrHistory.map((m) => m.overnight),
        lineStyle: { width: 1.5, color: CHART_COLORS.slate.base, type: 'dashed' },
        itemStyle: { color: CHART_COLORS.slate.base },
        showSymbol: false,
      },
      {
        name: 'Repo Rate',
        type: 'line',
        smooth: false,
        step: 'end',
        data: (() => {
          // Map repo rate to MCLR dates
          return mclrHistory.map((m) => {
            const mDate = m.date;
            const applicable = repoRate.filter((r) => r.date <= mDate);
            return applicable.length > 0 ? applicable[applicable.length - 1].rate : repoRate[0].rate;
          });
        })(),
        lineStyle: { width: 2.5, color: CHART_COLORS.rose.base },
        itemStyle: { color: CHART_COLORS.rose.base },
        showSymbol: false,
      },
    ],
    animationDuration: 800,
  };

  // Spread distribution bar chart
  const filteredSpreads = productFilter === 'all'
    ? clientSpreads
    : clientSpreads.filter((s) => s.productId === productFilter);

  const spreadBuckets = useMemo(() => {
    const buckets: Record<string, number> = {
      '<100 bps': 0,
      '100-150 bps': 0,
      '150-200 bps': 0,
      '200-250 bps': 0,
      '250-300 bps': 0,
      '>300 bps': 0,
    };
    for (const s of filteredSpreads) {
      const bps = s.spread * 100;
      if (bps < 100) buckets['<100 bps']++;
      else if (bps < 150) buckets['100-150 bps']++;
      else if (bps < 200) buckets['150-200 bps']++;
      else if (bps < 250) buckets['200-250 bps']++;
      else if (bps < 300) buckets['250-300 bps']++;
      else buckets['>300 bps']++;
    }
    return buckets;
  }, [filteredSpreads]);

  const spreadBarOption: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: t.tooltip.backgroundColor,
      borderColor: t.tooltip.borderColor,
      textStyle: t.tooltip.textStyle,
    },
    grid: { top: 20, left: 10, right: 16, bottom: 10, containLabel: true },
    xAxis: {
      type: 'category',
      data: Object.keys(spreadBuckets),
      axisLine: { lineStyle: { color: t.axisLine.color } },
      axisTick: { show: false },
      axisLabel: { color: t.axisLabel.color, fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      name: 'Count',
      nameTextStyle: { color: t.axisLabel.color, fontSize: 11 },
      axisLine: { show: false },
      splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
      axisLabel: { color: t.axisLabel.color },
    },
    series: [{
      type: 'bar',
      barWidth: '50%',
      itemStyle: { borderRadius: [4, 4, 0, 0], color: CHART_COLORS.blue.base },
      label: { show: true, position: 'top', fontWeight: 600, color: t.labelColor },
      data: Object.values(spreadBuckets),
    }],
  };

  // Rate sensitivity section
  const sensitivityData = useMemo(() => {
    return CUSTOMERS.map((c) => {
      const holding = c.productHoldings.find((h) => ['TL', 'CC', 'OD'].includes(h.productId));
      if (!holding) return null;
      const currentRate = holding.rate;
      const ratePlus25 = currentRate + 0.25;
      const rateMinus25 = currentRate - 0.25;
      const revenueImpact25 = holding.volume * 0.0025; // 25bps on volume
      return {
        clientName: c.name,
        product: holding.productId,
        currentRate,
        sensitivity: c.priceSensitivity,
        rateUp25Revenue: revenueImpact25,
        rateDown25Revenue: -revenueImpact25,
      };
    }).filter(Boolean).slice(0, 15);
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Pricing Dashboard</h2>
        <p className="text-muted-foreground">MCLR trends, spreads, and rate sensitivity analysis</p>
      </div>

      <ContextBar question={PAGE_CONTEXT['/dashboard/product-manager/pricing'].question} />

      {/* MCLR & Repo Rate Chart */}
      <section className="space-y-4">
        <SectionHeader title="Benchmark Rate History" description="MCLR & RBI Repo Rate (Apr 2023 - Mar 2026)" />
        <Card>
          <CardHeader><CardTitle className="text-base">MCLR & Repo Rate Trends</CardTitle></CardHeader>
          <CardContent>
            <ReactECharts option={mclrRepoOption} style={{ height: 360 }} notMerge lazyUpdate />
            <InsightCaption text="1-Year MCLR has trended downward following successive repo rate cuts, compressing lending spreads." icon="trend" />
          </CardContent>
        </Card>
      </section>

      {/* Spread Distribution */}
      <section className="space-y-4">
        <SectionHeader title="Client Spread Distribution" />
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Spread over 1-Year MCLR</CardTitle>
              <Select value={productFilter} onValueChange={setProductFilter}>
                <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Products</SelectItem>
                  <SelectItem value="TL">Term Loan</SelectItem>
                  <SelectItem value="CC">Cash Credit</SelectItem>
                  <SelectItem value="OD">Overdraft</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <ReactECharts option={spreadBarOption} style={{ height: 280 }} notMerge lazyUpdate />
          </CardContent>
        </Card>
      </section>

      {/* Client Spreads Table */}
      <section className="space-y-4">
        <SectionHeader title="Client Spread Details" description="Individual client spreads vs benchmark" />
        <Card>
          <CardContent className="pt-6">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Effective Rate</TableHead>
                    <TableHead className="text-right">Benchmark (1Y MCLR)</TableHead>
                    <TableHead className="text-right">Spread</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSpreads.map((s, i) => (
                    <TableRow key={`${s.clientId}-${s.productId}-${i}`}>
                      <TableCell className="font-medium">{s.clientName}</TableCell>
                      <TableCell><Badge variant="outline">{s.productId}</Badge></TableCell>
                      <TableCell className="text-right tabular-nums">{formatPercent(s.effectiveRate)}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatPercent(s.benchmark)}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant={s.spread >= 2 ? 'default' : s.spread >= 1.5 ? 'outline' : 'destructive'}>
                          {Math.round(s.spread * 100)} bps
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Rate Sensitivity */}
      <section className="space-y-4">
        <SectionHeader title="Rate Sensitivity Analysis" description="Impact of +-25bps rate change on revenue" />
        <Card>
          <CardContent className="pt-6">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Current Rate</TableHead>
                    <TableHead>Sensitivity</TableHead>
                    <TableHead className="text-right">+25bps Revenue Impact</TableHead>
                    <TableHead className="text-right">-25bps Revenue Impact</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sensitivityData.map((s, i) => s && (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{s.clientName}</TableCell>
                      <TableCell><Badge variant="outline">{s.product}</Badge></TableCell>
                      <TableCell className="text-right tabular-nums">{formatPercent(s.currentRate)}</TableCell>
                      <TableCell>
                        <Badge variant={getPriceSensitivityBadgeVariant(s.sensitivity)}>
                          {s.sensitivity}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-teal-700 dark:text-teal-400">
                        +₹{s.rateUp25Revenue.toFixed(2)}Cr
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-rose-700 dark:text-rose-400">
                        -₹{Math.abs(s.rateDown25Revenue).toFixed(2)}Cr
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
