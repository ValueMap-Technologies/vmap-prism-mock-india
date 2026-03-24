'use client';

import { useMemo } from 'react';
import { SectionHeader } from '@/components/layout/section-header';
import { SankeyChart } from '@/components/charts/sankey-chart';
import { PRODUCT_PERFORMANCE } from '@/data/product-performance';
import { PRODUCT_GROUPS } from '@/data/products';
import { formatCurrency, formatPercent } from '@/lib/formatters';
import { CHART_COLORS, WATERFALL_COLORS, SERIES_PALETTE } from '@/lib/chart-theme';
import { useChartTheme } from '@/hooks/use-chart-theme';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ContextBar } from '@/components/layout/context-bar';
import { PAGE_CONTEXT } from '@/config/context-questions';
import { InsightCaption } from '@/components/charts/insight-caption';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

export default function ProfitabilityPage() {
  const t = useChartTheme();

  // Aggregate totals
  const totals = useMemo(() => {
    return PRODUCT_PERFORMANCE.reduce(
      (acc, p) => ({
        revenue: acc.revenue + p.revenue,
        costOfFunds: acc.costOfFunds + p.costOfFunds,
        operatingCost: acc.operatingCost + p.operatingCost,
        riskCost: acc.riskCost + p.riskCost,
        netIncome: acc.netIncome + p.netIncome,
      }),
      { revenue: 0, costOfFunds: 0, operatingCost: 0, riskCost: 0, netIncome: 0 },
    );
  }, []);

  // Compute interest and fee income from the latest monthly data
  const incomeBreakdown = useMemo(() => {
    let interestIncome = 0;
    let feeIncome = 0;
    for (const p of PRODUCT_PERFORMANCE) {
      const lastYear = p.monthlyData.slice(-12);
      interestIncome += lastYear.reduce((s, m) => s + m.interestIncome, 0);
      feeIncome += lastYear.reduce((s, m) => s + m.feeIncome, 0);
    }
    return { interestIncome, feeIncome, grossRevenue: interestIncome + feeIncome };
  }, []);

  // Waterfall: Interest Income -> Fee Income -> Gross Revenue -> -CoF -> -OpCost -> -RiskCost -> Net Income
  const waterfallCategories = ['Interest\nIncome', 'Fee\nIncome', 'Gross\nRevenue', 'Cost of\nFunds', 'Operating\nCost', 'Risk\nCost', 'Net\nIncome'];
  const waterfallValues = [
    incomeBreakdown.interestIncome,
    incomeBreakdown.feeIncome,
    incomeBreakdown.grossRevenue,
    totals.costOfFunds,
    totals.operatingCost,
    totals.riskCost,
    totals.netIncome,
  ];

  // Build waterfall base + bar data
  const waterfallBase = [
    0,
    incomeBreakdown.interestIncome,
    0,
    totals.revenue - totals.costOfFunds,
    totals.revenue - totals.costOfFunds - totals.operatingCost,
    totals.revenue - totals.costOfFunds - totals.operatingCost - totals.riskCost,
    0,
  ];

  const waterfallColorList = [
    CHART_COLORS.blue.base,
    CHART_COLORS.teal.base,
    CHART_COLORS.indigo.base,
    CHART_COLORS.rose.base,
    CHART_COLORS.amber.base,
    CHART_COLORS.slate.base,
    CHART_COLORS.teal.base,
  ];

  const waterfallOption: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: t.tooltip.backgroundColor,
      borderColor: t.tooltip.borderColor,
      textStyle: t.tooltip.textStyle,
      formatter: (params: unknown) => {
        const items = params as { seriesIndex: number; axisValue: string; value: number }[];
        const visible = items.find((i) => i.seriesIndex === 1);
        if (!visible) return '';
        return `<div style="font-weight:600">${visible.axisValue.replace('\n', ' ')}</div><div style="font-size:15px;margin-top:4px">₹${visible.value.toFixed(1)}M</div>`;
      },
    },
    grid: { top: 30, left: 10, right: 16, bottom: 10, containLabel: true },
    xAxis: {
      type: 'category',
      data: waterfallCategories,
      axisLine: { lineStyle: { color: t.axisLine.color } },
      axisTick: { show: false },
      axisLabel: { color: t.axisLabel.color, fontSize: 10, interval: 0 },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
      axisLabel: { color: t.axisLabel.color, fontSize: 11, formatter: '₹{value}M' },
    },
    series: [
      {
        name: 'Base',
        type: 'bar',
        stack: 'waterfall',
        silent: true,
        itemStyle: { color: 'transparent' },
        emphasis: { itemStyle: { color: 'transparent' } },
        data: waterfallBase,
      },
      {
        name: 'Amount',
        type: 'bar',
        stack: 'waterfall',
        barWidth: '40%',
        itemStyle: { borderRadius: [4, 4, 0, 0] },
        label: {
          show: true,
          position: 'top',
          formatter: (params: unknown) => {
            const p = params as { value: number };
            return `₹${p.value.toFixed(0)}M`;
          },
          fontSize: 10,
          fontWeight: 600,
          color: t.labelColor,
        },
        data: waterfallValues.map((val, i) => ({
          value: Math.round(val * 10) / 10,
          itemStyle: { color: waterfallColorList[i] },
        })),
      },
    ],
    animationDuration: 800,
  };

  // Group-level P&L
  const groupPnL = useMemo(() => {
    return PRODUCT_GROUPS.map((g) => {
      const prods = PRODUCT_PERFORMANCE.filter((p) => p.group === g.id);
      const revenue = prods.reduce((s, p) => s + p.revenue, 0);
      const cof = prods.reduce((s, p) => s + p.costOfFunds, 0);
      const opCost = prods.reduce((s, p) => s + p.operatingCost, 0);
      const riskCost = prods.reduce((s, p) => s + p.riskCost, 0);
      const netIncome = prods.reduce((s, p) => s + p.netIncome, 0);
      const avgRaroc = revenue > 0 ? prods.reduce((s, p) => s + p.raroc * p.revenue, 0) / revenue : 0;
      return { name: g.name, revenue, costOfFunds: cof, operatingCost: opCost, riskCost, netIncome, raroc: avgRaroc };
    });
  }, []);

  // ROE: assets-only vs full relationship
  const assetsOnly = useMemo(() => {
    const prods = PRODUCT_PERFORMANCE.filter((p) => p.group === 'assets');
    const ni = prods.reduce((s, p) => s + p.netIncome, 0);
    const vol = prods.reduce((s, p) => s + p.volume, 0);
    return { netIncome: ni, roe: vol > 0 ? (ni / (vol * 0.12)) * 100 : 0 };
  }, []);

  const fullRelationship = useMemo(() => {
    const ni = PRODUCT_PERFORMANCE.reduce((s, p) => s + p.netIncome, 0);
    const vol = PRODUCT_PERFORMANCE.reduce((s, p) => s + p.volume, 0);
    return { netIncome: ni, roe: vol > 0 ? (ni / (vol * 0.12)) * 100 : 0 };
  }, []);

  const roeCompareOption: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: t.tooltip.backgroundColor,
      borderColor: t.tooltip.borderColor,
      textStyle: t.tooltip.textStyle,
    },
    grid: { top: 30, left: 10, right: 16, bottom: 10, containLabel: true },
    xAxis: {
      type: 'category',
      data: ['Assets Only', 'Full Relationship'],
      axisLine: { lineStyle: { color: t.axisLine.color } },
      axisTick: { show: false },
      axisLabel: { color: t.axisLabel.color, fontSize: 12 },
    },
    yAxis: {
      type: 'value',
      name: 'ROE (%)',
      nameTextStyle: { color: t.axisLabel.color, fontSize: 11 },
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
        { value: Math.round(assetsOnly.roe * 100) / 100, itemStyle: { color: CHART_COLORS.blue.base } },
        { value: Math.round(fullRelationship.roe * 100) / 100, itemStyle: { color: CHART_COLORS.teal.base } },
      ],
    }],
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Profitability Waterfall</h2>
        <p className="text-muted-foreground">Revenue decomposition and P&L analysis across the SME portfolio</p>
      </div>

      <ContextBar question={PAGE_CONTEXT['/dashboard/product-manager/profitability'].question} />

      {/* Waterfall Chart */}
      <section className="space-y-4">
        <SectionHeader title="Revenue Waterfall" description="Interest Income through to Net Income" />
        <Card>
          <CardHeader><CardTitle className="text-base">Portfolio P&L Waterfall</CardTitle></CardHeader>
          <CardContent>
            <ReactECharts option={waterfallOption} style={{ height: 380 }} notMerge lazyUpdate />
            <InsightCaption text="Cost of funds and operating cost account for the largest margin compression between gross revenue and net income." icon="trend" />
          </CardContent>
        </Card>
      </section>

      {/* Cross-product P&L Table */}
      <section className="space-y-4">
        <SectionHeader title="Cross-Product P&L" description="Decomposition by product group" />
        <Card>
          <CardContent className="pt-6">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product Group</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">Cost of Funds</TableHead>
                    <TableHead className="text-right">Op. Cost</TableHead>
                    <TableHead className="text-right">Risk Cost</TableHead>
                    <TableHead className="text-right">Net Income</TableHead>
                    <TableHead className="text-right">RAROC</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {groupPnL.map((g) => (
                    <TableRow key={g.name}>
                      <TableCell className="font-medium">{g.name}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatCurrency(g.revenue, true)}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatCurrency(g.costOfFunds, true)}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatCurrency(g.operatingCost, true)}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatCurrency(g.riskCost, true)}</TableCell>
                      <TableCell className="text-right tabular-nums font-semibold">{formatCurrency(g.netIncome, true)}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant={g.raroc >= 15 ? 'default' : 'outline'}>
                          {formatPercent(g.raroc)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="font-bold border-t-2">
                    <TableCell>Total</TableCell>
                    <TableCell className="text-right tabular-nums">{formatCurrency(totals.revenue, true)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatCurrency(totals.costOfFunds, true)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatCurrency(totals.operatingCost, true)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatCurrency(totals.riskCost, true)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatCurrency(totals.netIncome, true)}</TableCell>
                    <TableCell className="text-right">-</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* ROE Comparison */}
      <section className="space-y-4">
        <SectionHeader title="ROE Comparison" description="Assets-only vs full relationship value" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <CardHeader><CardTitle className="text-base">ROE: Assets vs Full Relationship</CardTitle></CardHeader>
            <CardContent>
              <ReactECharts option={roeCompareOption} style={{ height: 300 }} notMerge lazyUpdate />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Value of Full Relationship</CardTitle></CardHeader>
            <CardContent className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <p className="text-sm text-muted-foreground">Assets-Only Net Income</p>
                  <p className="text-xl font-bold mt-1">{formatCurrency(assetsOnly.netIncome, true)}</p>
                  <p className="text-sm text-muted-foreground mt-1">ROE: {formatPercent(assetsOnly.roe)}</p>
                </div>
                <div className="p-4 rounded-lg bg-teal-500/5 border border-teal-500/20">
                  <p className="text-sm text-muted-foreground">Full Relationship Net Income</p>
                  <p className="text-xl font-bold mt-1">{formatCurrency(fullRelationship.netIncome, true)}</p>
                  <p className="text-sm text-teal-700 dark:text-teal-400 mt-1">ROE: {formatPercent(fullRelationship.roe)}</p>
                </div>
              </div>
              <div className="p-4 rounded-lg bg-muted/50 border">
                <p className="text-sm font-medium">Incremental Value from Context Products</p>
                <p className="text-lg font-bold text-teal-700 dark:text-teal-400 mt-1">
                  +{formatCurrency(fullRelationship.netIncome - assetsOnly.netIncome, true)} Net Income
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Deposits, trade finance, and transaction banking add {formatPercent(fullRelationship.roe - assetsOnly.roe)} additional ROE
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Sankey */}
      <section className="space-y-4">
        <SectionHeader title="Revenue Flow" description="Sankey view of revenue to net income" />
        <SankeyChart
          title="Portfolio Revenue Flow"
          revenue={totals.revenue}
          costOfFunds={totals.costOfFunds}
          operatingCost={totals.operatingCost}
          riskCost={totals.riskCost}
          netIncome={totals.netIncome}
          height={320}
        />
      </section>
    </div>
  );
}
