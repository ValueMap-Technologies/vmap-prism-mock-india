'use client';

import { Suspense } from 'react';
import { DashboardSkeleton } from '@/components/layout/dashboard-skeleton';
import { SectionHeader } from '@/components/layout/section-header';
import { InsightBanner } from '@/components/layout/insight-banner';
import { KPICard } from '@/components/charts/kpi-card';
import { SankeyChart } from '@/components/charts/sankey-chart';
import { InsightCaption } from '@/components/charts/insight-caption';
import { ContextBar } from '@/components/layout/context-bar';
import { PAGE_CONTEXT } from '@/config/context-questions';
import { PRODUCT_PERFORMANCE, getGroupAggregatedKPIs } from '@/data/product-performance';
import { formatCurrency, formatPercent } from '@/lib/formatters';
import { CHART_COLORS, SERIES_PALETTE } from '@/lib/chart-theme';
import { useChartTheme } from '@/hooks/use-chart-theme';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

function ProfitabilityContent() {
  const t = useChartTheme();

  const assetsKpis = getGroupAggregatedKPIs('assets');
  const liabilitiesKpis = getGroupAggregatedKPIs('liabilities');
  const tradeKpis = getGroupAggregatedKPIs('trade-finance');

  const assetsProducts = PRODUCT_PERFORMANCE.filter(p => p.group === 'assets');
  const liabProducts = PRODUCT_PERFORMANCE.filter(p => p.group === 'liabilities');
  const tradeProducts = PRODUCT_PERFORMANCE.filter(p => p.group === 'trade-finance');

  // Waterfall data: Revenue -> CoF -> OpCost -> RiskCost -> Net Income
  const waterfallCategories = ['Revenue', 'Cost of Funds', 'Operating Cost', 'Risk Cost', 'Net Income'];
  const revenue = assetsKpis.revenue;
  const cof = assetsKpis.costOfFunds;
  const opCost = assetsKpis.operatingCost;
  const riskCost = assetsKpis.riskCost;
  const netIncome = assetsKpis.netIncome;

  // Invisible base for waterfall
  const waterfallBase = [0, revenue - cof, revenue - cof - opCost, revenue - cof - opCost - riskCost, 0];
  const waterfallValues = [revenue, -cof, -opCost, -riskCost, netIncome];
  const waterfallColors = [
    CHART_COLORS.revenue.base,
    CHART_COLORS.costOfFunds.base,
    CHART_COLORS.opCost.base,
    CHART_COLORS.riskCost.base,
    CHART_COLORS.netIncome.base,
  ];

  const waterfallOption: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      ...t.tooltip,
      formatter: (params: unknown) => {
        const arr = params as Array<{ axisValue: string; seriesIndex: number; value: number }>;
        const item = arr.find(p => p.seriesIndex === 1);
        if (!item) return '';
        const absVal = Math.abs(item.value);
        const sign = item.value < 0 ? '-' : '';
        return `<div style="font-weight:600">${item.axisValue}</div><div style="font-size:15px;margin-top:4px">${sign}₹${absVal.toFixed(1)}M</div>`;
      },
    },
    grid: { top: 30, left: 60, right: 30, bottom: 40 },
    xAxis: {
      type: 'category',
      data: waterfallCategories,
      axisLabel: { color: t.axisLabel.color, fontSize: 11 },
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
        name: 'Base',
        type: 'bar',
        stack: 'waterfall',
        silent: true,
        itemStyle: { color: 'transparent', borderColor: 'transparent' },
        data: waterfallBase.map(v => Math.round(v * 10) / 10),
      },
      {
        name: 'Value',
        type: 'bar',
        stack: 'waterfall',
        data: waterfallValues.map((v, i) => ({
          value: Math.round(Math.abs(v) * 10) / 10,
          itemStyle: {
            color: waterfallColors[i],
            borderRadius: [4, 4, 0, 0],
          },
        })),
        label: {
          show: true,
          position: 'top',
          color: t.labelColor,
          fontSize: 11,
          fontWeight: 600,
          formatter: (params: unknown) => {
            const p = params as { dataIndex: number };
            const val = waterfallValues[p.dataIndex];
            return `${val < 0 ? '-' : ''}₹${Math.abs(val).toFixed(1)}M`;
          },
        },
      },
    ],
    animationDuration: 800,
  };

  // Cross-product context table
  const contextGroups = [
    {
      group: 'Liabilities (CA/SA/TD)',
      contribution: 'Funding credits & low-cost deposits',
      revenue: liabilitiesKpis.revenue,
      netIncome: liabilitiesKpis.netIncome,
      feeIncome: liabProducts.reduce((sum, p) => sum + p.revenue * 0.4, 0),
      fundingCredit: liabilitiesKpis.volume * 0.045, // approximate funding credit
    },
    {
      group: 'Trade Finance (LC/BG/FTF)',
      contribution: 'Fee income & non-fund based',
      revenue: tradeKpis.revenue,
      netIncome: tradeKpis.netIncome,
      feeIncome: tradeProducts.reduce((sum, p) => sum + p.revenue * 0.7, 0),
      fundingCredit: 0,
    },
  ];

  // Funding credit analysis
  const casaBalance = liabProducts.filter(p => p.productId === 'CA' || p.productId === 'SA')
    .reduce((sum, p) => sum + p.volume, 0);
  const tdBalance = liabProducts.find(p => p.productId === 'TD')?.volume || 0;
  const totalDeposits = casaBalance + tdBalance;
  const avgDepositCost = liabilitiesKpis.costOfFunds / liabilitiesKpis.revenue * 100;
  const marketFundingRate = 8.5; // benchmark
  const fundingSavings = (marketFundingRate - avgDepositCost) * totalDeposits / 100;

  const fundingChartOption: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      ...t.tooltip,
    },
    legend: {
      data: ['CASA Balance', 'TD Balance', 'Effective CoF %'],
      textStyle: { color: t.legend.color },
      bottom: 0,
    },
    grid: { top: 30, left: 60, right: 60, bottom: 50 },
    xAxis: {
      type: 'category',
      data: ['Current Account', 'Savings Account', 'Term Deposit'],
      axisLabel: { color: t.axisLabel.color },
      axisLine: { lineStyle: { color: t.axisLine.color } },
    },
    yAxis: [
      {
        type: 'value',
        name: '₹Cr',
        nameTextStyle: { color: t.axisLabel.color },
        axisLabel: { color: t.axisLabel.color },
        splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
      },
      {
        type: 'value',
        name: 'CoF %',
        nameTextStyle: { color: t.axisLabel.color },
        axisLabel: { color: t.axisLabel.color },
        splitLine: { show: false },
      },
    ],
    series: [
      {
        name: 'CASA Balance',
        type: 'bar',
        data: [120, 85, 0],
        itemStyle: { color: CHART_COLORS.teal.base, borderRadius: [3, 3, 0, 0] },
      },
      {
        name: 'TD Balance',
        type: 'bar',
        data: [0, 0, 145],
        itemStyle: { color: CHART_COLORS.blue.base, borderRadius: [3, 3, 0, 0] },
      },
      {
        name: 'Effective CoF %',
        type: 'line',
        yAxisIndex: 1,
        data: [0, 3.5, 7.0],
        lineStyle: { color: CHART_COLORS.amber.base, width: 2 },
        symbol: 'circle',
        symbolSize: 8,
        itemStyle: { color: CHART_COLORS.amber.base },
      },
    ],
    animationDuration: 800,
  };

  // ROE comparison
  const assetsOnlyROE = assetsKpis.netIncome / (assetsKpis.revenue * 12 * 0.12) * 100;
  const fullRelROE = (assetsKpis.netIncome + liabilitiesKpis.netIncome + tradeKpis.netIncome)
    / ((assetsKpis.revenue + liabilitiesKpis.revenue + tradeKpis.revenue) * 12 * 0.12) * 100;

  const roeCompOption: EChartsOption = {
    tooltip: { trigger: 'axis', ...t.tooltip },
    grid: { top: 20, left: 60, right: 30, bottom: 30 },
    xAxis: {
      type: 'category',
      data: ['Assets-Only ROE', 'Full Relationship ROE'],
      axisLabel: { color: t.axisLabel.color },
      axisLine: { lineStyle: { color: t.axisLine.color } },
    },
    yAxis: {
      type: 'value',
      name: '%',
      nameTextStyle: { color: t.axisLabel.color },
      axisLabel: { color: t.axisLabel.color },
      splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
    },
    series: [{
      type: 'bar',
      data: [
        { value: Math.round(assetsOnlyROE * 100) / 100, itemStyle: { color: CHART_COLORS.blue.base, borderRadius: [4, 4, 0, 0] } },
        { value: Math.round(fullRelROE * 100) / 100, itemStyle: { color: CHART_COLORS.teal.base, borderRadius: [4, 4, 0, 0] } },
      ],
      barWidth: 60,
      label: {
        show: true,
        position: 'top',
        color: t.labelColor,
        fontWeight: 600,
        formatter: (params: unknown) => `${(params as { value: number }).value.toFixed(2)}%`,
      },
    }],
    animationDuration: 800,
  };

  const insights = [
    `Assets P&L: ₹${revenue.toFixed(1)}M revenue → ₹${netIncome.toFixed(1)}M net income (${formatPercent(netIncome / revenue * 100)} margin)`,
    `Cost of Funds at ${formatPercent(cof / revenue * 100)} of revenue — CASA/TD deposits provide ₹${fundingSavings.toFixed(1)}M funding credit advantage`,
    `Full relationship ROE (${formatPercent(fullRelROE)}) exceeds assets-only ROE (${formatPercent(assetsOnlyROE)}) by ${formatPercent(fullRelROE - assetsOnlyROE)}`,
    `Trade Finance contributes ₹${tradeKpis.revenue.toFixed(1)}M in fee-heavy revenue — enhancing non-interest income`,
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">PGM Profitability Waterfall</h2>
        <p className="text-muted-foreground">Assets Group — P&L Decomposition with Cross-Product Context</p>
      </div>

      <ContextBar question={PAGE_CONTEXT['/dashboard/group/profitability'].question} />

      <InsightBanner insights={insights} />

      <section className="space-y-4">
        <SectionHeader title="P&L Waterfall" description="Revenue to Net Income decomposition for Assets group" />
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Assets Group P&L Waterfall</CardTitle>
          </CardHeader>
          <CardContent>
            <ReactECharts option={waterfallOption} style={{ height: 380 }} notMerge lazyUpdate />
            <InsightCaption
              text={`Net income margin of ${formatPercent(netIncome / revenue * 100)} — Cost of Funds is the largest cost component at ₹${cof.toFixed(1)}M`}
              icon="trend"
            />
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <SectionHeader title="Cross-Product Context" description="How Liabilities and Trade Finance contribute to group profitability" />
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Cross-Product Revenue Contributions</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product Group</TableHead>
                  <TableHead>Contribution Type</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">Fee Income</TableHead>
                  <TableHead className="text-right">Net Income</TableHead>
                  <TableHead className="text-right">Funding Credit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="bg-primary/5">
                  <TableCell className="font-medium">Assets (TL/CC/OD)</TableCell>
                  <TableCell>Interest income & lending fees</TableCell>
                  <TableCell className="text-right">{formatCurrency(assetsKpis.revenue, true)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(assetsKpis.revenue * 0.12, true)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(assetsKpis.netIncome, true)}</TableCell>
                  <TableCell className="text-right text-muted-foreground">—</TableCell>
                </TableRow>
                {contextGroups.map((g) => (
                  <TableRow key={g.group}>
                    <TableCell className="font-medium">{g.group}</TableCell>
                    <TableCell>{g.contribution}</TableCell>
                    <TableCell className="text-right">{formatCurrency(g.revenue, true)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(g.feeIncome, true)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(g.netIncome, true)}</TableCell>
                    <TableCell className="text-right">
                      {g.fundingCredit > 0 ? formatCurrency(g.fundingCredit, true) : '—'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <SectionHeader title="Funding Credit Analysis" description="How CASA/TD balances reduce effective cost of funds" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Deposit Balances & Cost of Funds</CardTitle>
            </CardHeader>
            <CardContent>
              <ReactECharts option={fundingChartOption} style={{ height: 300 }} notMerge lazyUpdate />
            </CardContent>
          </Card>
          <div className="space-y-4">
            <KPICard
              title="CASA Balance"
              value={`₹${casaBalance}Cr`}
              subtitle="CA + SA combined"
              status="good"
              index={0}
            />
            <KPICard
              title="TD Balance"
              value={`₹${tdBalance}Cr`}
              subtitle="Term Deposits"
              status="good"
              index={1}
            />
            <KPICard
              title="Funding Cost Savings"
              value={`₹${fundingSavings.toFixed(1)}M`}
              subtitle={`vs market rate of ${marketFundingRate}%`}
              status="good"
              index={2}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeader title="ROE Comparison" description="Assets-only vs full relationship returns" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">ROE: Assets Only vs Full Relationship</CardTitle>
            </CardHeader>
            <CardContent>
              <ReactECharts option={roeCompOption} style={{ height: 280 }} notMerge lazyUpdate />
            </CardContent>
          </Card>
          <div className="space-y-4">
            <KPICard
              title="Assets-Only ROE"
              value={formatPercent(assetsOnlyROE)}
              gauge={{ value: assetsOnlyROE, max: 30, thresholds: [8, 12] }}
              status={assetsOnlyROE >= 12 ? 'good' : assetsOnlyROE >= 8 ? 'warning' : 'danger'}
              target="12.00%"
              index={0}
            />
            <KPICard
              title="Full Relationship ROE"
              value={formatPercent(fullRelROE)}
              gauge={{ value: fullRelROE, max: 30, thresholds: [8, 12] }}
              status={fullRelROE >= 12 ? 'good' : fullRelROE >= 8 ? 'warning' : 'danger'}
              target="12.00%"
              index={1}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeader title="Revenue Flow" description="Sankey diagram showing how revenue flows to net income" />
        <SankeyChart
          title="Assets Group — Revenue Flow"
          revenue={revenue}
          costOfFunds={cof}
          operatingCost={opCost}
          riskCost={riskCost}
          netIncome={netIncome}
          height={350}
        />
      </section>
    </div>
  );
}

export default function GroupProfitability() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <ProfitabilityContent />
    </Suspense>
  );
}
