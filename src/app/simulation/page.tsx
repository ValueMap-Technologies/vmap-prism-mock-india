'use client';

import { useState, useMemo } from 'react';
import { KPICard } from '@/components/charts/kpi-card';
import { SectionHeader } from '@/components/layout/section-header';
import { PRODUCTS } from '@/data/products';
import { CUSTOMERS } from '@/data/customers';
import { getProductPerformance, PRODUCT_PERFORMANCE } from '@/data/product-performance';
import { SEASONAL_PATTERNS } from '@/data/seasonal';
import { formatCurrency, formatPercent } from '@/lib/formatters';
import { CHART_COLORS, SERIES_PALETTE } from '@/lib/chart-theme';
import { useChartTheme } from '@/hooks/use-chart-theme';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ARCHETYPE_LABELS } from '@/types';
import { ArrowRight } from 'lucide-react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import type { ProductCode } from '@/types';

// --- Shared ResultComparison component ---
function ResultComparison({ label, original, simulated, delta, isPercentage }: {
  label: string; original: string; simulated: string; delta: number; isPercentage: boolean;
}) {
  const isPositive = delta >= 0;
  const deltaStr = isPercentage
    ? `${delta >= 0 ? '+' : ''}${delta.toFixed(2)}%`
    : `${delta >= 0 ? '+' : ''}₹${Math.abs(delta).toFixed(1)}M`;

  return (
    <div className="p-4 rounded-lg border">
      <p className="text-sm font-medium text-muted-foreground mb-3">{label}</p>
      <div className="flex items-center gap-3">
        <div className="text-center">
          <p className="text-xs text-muted-foreground">Current</p>
          <p className="text-lg font-bold">{original}</p>
        </div>
        <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
        <div className="text-center">
          <p className="text-xs text-muted-foreground">Simulated</p>
          <p className="text-lg font-bold">{simulated}</p>
        </div>
        <Badge variant={isPositive ? 'default' : 'destructive'} className="ml-auto">
          {deltaStr}
        </Badge>
      </div>
    </div>
  );
}

// --- Rate Change Mode ---
function RateChangeMode() {
  const t = useChartTheme();
  const [selectedProduct, setSelectedProduct] = useState('TL');
  const [rateChange, setRateChange] = useState(0);
  const [elasticity, setElasticity] = useState<'optimistic' | 'base' | 'pessimistic'>('base');

  const perf = getProductPerformance(selectedProduct as ProductCode);
  const product = PRODUCTS.find((p) => p.id === selectedProduct);
  if (!perf || !product) return null;

  const elasticityFactor = elasticity === 'optimistic' ? 0.3 : elasticity === 'base' ? 0.7 : 1.2;
  const rateChangePct = rateChange / 10000;
  const volumeEffect = -rateChangePct * elasticityFactor * perf.volume;

  const newRate = product.averageRate + rateChange / 100;
  const newVolume = perf.volume + volumeEffect;
  const newRevenue = (newRate / 100) * newVolume;
  const cofRate = perf.costOfFunds / perf.volume;
  const newCostOfFunds = cofRate * newVolume;
  const newNetIncome = newRevenue - newCostOfFunds - perf.operatingCost - perf.riskCost;
  const newNim = newVolume > 0 ? ((newRevenue - newCostOfFunds) / newVolume) * 100 : 0;
  const originalNim = perf.volume > 0 ? ((perf.revenue - perf.costOfFunds) / perf.volume) * 100 : 0;
  const newRaroc = newRevenue > 0 ? (newNetIncome / (newRevenue * 3.5)) * 100 : 0;

  // Before/after table data for all 3 scenarios
  const scenarios = (['optimistic', 'base', 'pessimistic'] as const).map((e) => {
    const ef = e === 'optimistic' ? 0.3 : e === 'base' ? 0.7 : 1.2;
    const ve = -rateChangePct * ef * perf!.volume;
    const nv = perf!.volume + ve;
    const nr = (newRate / 100) * nv;
    const ncof = cofRate * nv;
    const nni = nr - ncof - perf!.operatingCost - perf!.riskCost;
    return { scenario: e, volume: nv, revenue: nr, netIncome: nni };
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-base">Parameters</CardTitle></CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label>Product</Label>
              <Select value={selectedProduct} onValueChange={(v) => { setSelectedProduct(v); setRateChange(0); }}>
                <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PRODUCTS.filter((p) => p.entitlement === 'entitled').map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <Label>Rate Change</Label>
                <span className="text-sm font-mono">{rateChange > 0 ? '+' : ''}{rateChange} bps</span>
              </div>
              <Slider value={[rateChange]} onValueChange={(v) => setRateChange(v[0])} min={-500} max={500} step={5} />
              <div className="flex justify-between mt-1 text-xs text-muted-foreground"><span>-500 bps</span><span>+500 bps</span></div>
            </div>
            <div>
              <Label>Elasticity Scenario</Label>
              <Select value={elasticity} onValueChange={(v) => setElasticity(v as typeof elasticity)}>
                <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="optimistic">Optimistic (low sensitivity)</SelectItem>
                  <SelectItem value="base">Base</SelectItem>
                  <SelectItem value="pessimistic">Pessimistic (high sensitivity)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Results - {product.name}</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <ResultComparison label="Revenue" original={formatCurrency(perf.revenue, true)} simulated={formatCurrency(Math.round(newRevenue * 10) / 10, true)} delta={newRevenue - perf.revenue} isPercentage={false} />
              <ResultComparison label="NIM" original={formatPercent(originalNim)} simulated={formatPercent(Math.round(newNim * 100) / 100)} delta={newNim - originalNim} isPercentage />
              <ResultComparison label="Net Income" original={formatCurrency(perf.netIncome, true)} simulated={formatCurrency(Math.round(newNetIncome * 10) / 10, true)} delta={newNetIncome - perf.netIncome} isPercentage={false} />
              <ResultComparison label="RAROC" original={formatPercent(perf.raroc)} simulated={formatPercent(Math.round(newRaroc * 100) / 100)} delta={newRaroc - perf.raroc} isPercentage />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Scenario comparison table */}
      <Card>
        <CardHeader><CardTitle className="text-base">3-Scenario Comparison ({rateChange > 0 ? '+' : ''}{rateChange} bps)</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Scenario</TableHead>
                <TableHead className="text-right">Volume (₹Cr)</TableHead>
                <TableHead className="text-right">Revenue (₹M)</TableHead>
                <TableHead className="text-right">Net Income (₹M)</TableHead>
                <TableHead className="text-right">Delta NI (₹M)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scenarios.map((s) => (
                <TableRow key={s.scenario}>
                  <TableCell className="capitalize font-medium">{s.scenario}</TableCell>
                  <TableCell className="text-right tabular-nums">{s.volume.toFixed(1)}</TableCell>
                  <TableCell className="text-right tabular-nums">{s.revenue.toFixed(1)}</TableCell>
                  <TableCell className="text-right tabular-nums">{s.netIncome.toFixed(1)}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant={s.netIncome >= perf!.netIncome ? 'default' : 'destructive'}>
                      {(s.netIncome - perf!.netIncome) >= 0 ? '+' : ''}{(s.netIncome - perf!.netIncome).toFixed(1)}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

// --- Agricultural Stress Mode ---
function AgriStressMode() {
  const t = useChartTheme();
  const [scenario, setScenario] = useState<'normal' | 'disrupted'>('normal');

  const harvestClients = CUSTOMERS.filter((c) => c.archetype === 'harvest-depositor');
  const pattern = SEASONAL_PATTERNS.find((p) => p.archetype === 'harvest-depositor')!;

  const MONTH_LABELS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];

  // In disrupted scenario: deposits drop 30%, CC/OD utilisation increases 40%, SMA risk flagged
  const stressData = harvestClients.map((c) => {
    const deposits = c.productHoldings.filter((h) => ['CA', 'SA', 'TD'].includes(h.productId));
    const creditLines = c.productHoldings.filter((h) => ['CC', 'OD'].includes(h.productId));

    const totalDeposits = deposits.reduce((s, h) => s + h.volume, 0);
    const totalCredit = creditLines.reduce((s, h) => s + h.volume, 0);

    const normalDeposit = totalDeposits;
    const disruptedDeposit = totalDeposits * 0.7;
    const normalCredit = totalCredit;
    const disruptedCredit = totalCredit * 1.4;
    const smaRisk = scenario === 'disrupted' && c.riskBand !== 'A';

    return {
      id: c.id,
      name: c.name,
      riskBand: c.riskBand,
      normalDeposit,
      disruptedDeposit,
      normalCredit,
      disruptedCredit,
      depositDrawdown: normalDeposit - disruptedDeposit,
      creditIncrease: disruptedCredit - normalCredit,
      smaRisk,
      currentSMA: c.smaStatus,
    };
  });

  const depositBarOption: EChartsOption = {
    tooltip: { trigger: 'axis', backgroundColor: t.tooltip.backgroundColor, borderColor: t.tooltip.borderColor, textStyle: t.tooltip.textStyle },
    legend: { bottom: 0, textStyle: { color: t.legend.color, fontSize: 11 } },
    grid: { top: 20, left: 10, right: 16, bottom: 40, containLabel: true },
    xAxis: {
      type: 'category',
      data: stressData.map((d) => d.name.split(' ')[0]),
      axisLine: { lineStyle: { color: t.axisLine.color } },
      axisTick: { show: false },
      axisLabel: { color: t.axisLabel.color, fontSize: 10, rotate: 20 },
    },
    yAxis: {
      type: 'value',
      name: '₹Cr',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
      axisLabel: { color: t.axisLabel.color },
    },
    series: [
      {
        name: 'Normal Deposits',
        type: 'bar',
        barWidth: '25%',
        barGap: '10%',
        itemStyle: { borderRadius: [4, 4, 0, 0], color: CHART_COLORS.teal.base },
        data: stressData.map((d) => Math.round(d.normalDeposit * 10) / 10),
      },
      {
        name: 'Disrupted Deposits',
        type: 'bar',
        barWidth: '25%',
        itemStyle: { borderRadius: [4, 4, 0, 0], color: CHART_COLORS.rose.base },
        data: stressData.map((d) => Math.round(d.disruptedDeposit * 10) / 10),
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Label>Scenario</Label>
        <Select value={scenario} onValueChange={(v) => setScenario(v as 'normal' | 'disrupted')}>
          <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="normal">Normal Monsoon</SelectItem>
            <SelectItem value="disrupted">Monsoon Disruption / Crop Failure</SelectItem>
          </SelectContent>
        </Select>
        {scenario === 'disrupted' && (
          <Badge variant="destructive">STRESS SCENARIO ACTIVE</Badge>
        )}
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Deposit Drawdown - Harvest Depositor Clients</CardTitle></CardHeader>
        <CardContent>
          <ReactECharts option={depositBarOption} style={{ height: 300 }} notMerge lazyUpdate />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Harvest Depositor Stress Impact</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Risk Band</TableHead>
                  <TableHead className="text-right">Normal Deposit</TableHead>
                  <TableHead className="text-right">Stressed Deposit</TableHead>
                  <TableHead className="text-right">Drawdown</TableHead>
                  <TableHead className="text-right">CC/OD Increase</TableHead>
                  <TableHead>SMA Risk</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stressData.map((d) => (
                  <TableRow key={d.id} className={scenario === 'disrupted' && d.smaRisk ? 'bg-rose-500/5' : ''}>
                    <TableCell className="font-medium">{d.name}</TableCell>
                    <TableCell><Badge variant="outline">{d.riskBand}</Badge></TableCell>
                    <TableCell className="text-right tabular-nums">₹{d.normalDeposit.toFixed(1)}Cr</TableCell>
                    <TableCell className="text-right tabular-nums">
                      ₹{(scenario === 'disrupted' ? d.disruptedDeposit : d.normalDeposit).toFixed(1)}Cr
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-rose-700 dark:text-rose-400">
                      {scenario === 'disrupted' ? `-₹${d.depositDrawdown.toFixed(1)}Cr` : '-'}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-amber-700 dark:text-amber-400">
                      {scenario === 'disrupted' ? `+₹${d.creditIncrease.toFixed(1)}Cr` : '-'}
                    </TableCell>
                    <TableCell>
                      {scenario === 'disrupted' && d.smaRisk ? (
                        <Badge variant="destructive">SMA Flagged</Badge>
                      ) : (
                        <Badge variant="outline">{d.currentSMA}</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// --- Multi-Variable Mode ---
function MultiVariableMode() {
  const [rateChange, setRateChange] = useState(0);
  const [utilisationChange, setUtilisationChange] = useState(0);
  const [depositChange, setDepositChange] = useState(0);
  const [feeChange, setFeeChange] = useState(0);
  const [cofChange, setCofChange] = useState(0);

  // Aggregate portfolio-level impact
  const totals = useMemo(() => PRODUCT_PERFORMANCE.reduce(
    (acc, p) => ({
      revenue: acc.revenue + p.revenue,
      costOfFunds: acc.costOfFunds + p.costOfFunds,
      operatingCost: acc.operatingCost + p.operatingCost,
      riskCost: acc.riskCost + p.riskCost,
      netIncome: acc.netIncome + p.netIncome,
      volume: acc.volume + p.volume,
    }),
    { revenue: 0, costOfFunds: 0, operatingCost: 0, riskCost: 0, netIncome: 0, volume: 0 },
  ), []);

  const rateMultiplier = 1 + rateChange / 10000;
  const volMultiplier = 1 + utilisationChange / 100;
  const depositMultiplier = 1 + depositChange / 100;
  const feeMultiplier = 1 + feeChange / 100;
  const cofMultiplier = 1 + cofChange / 10000;

  const newRevenue = totals.revenue * rateMultiplier * volMultiplier + totals.revenue * 0.3 * (feeMultiplier - 1);
  const newCoF = totals.costOfFunds * cofMultiplier * depositMultiplier;
  const newNI = newRevenue - newCoF - totals.operatingCost - totals.riskCost;
  const originalNim = ((totals.revenue - totals.costOfFunds) / totals.volume) * 100;
  const newNim = totals.volume > 0 ? ((newRevenue - newCoF) / (totals.volume * volMultiplier)) * 100 : 0;

  const sliders: { label: string; value: number; set: (v: number) => void; min: number; max: number; step: number; unit: string }[] = [
    { label: 'Interest Rate', value: rateChange, set: setRateChange, min: -200, max: 200, step: 5, unit: 'bps' },
    { label: 'Utilisation / Volume', value: utilisationChange, set: setUtilisationChange, min: -30, max: 30, step: 1, unit: '%' },
    { label: 'Deposit Growth', value: depositChange, set: setDepositChange, min: -20, max: 20, step: 1, unit: '%' },
    { label: 'Fee Income', value: feeChange, set: setFeeChange, min: -20, max: 20, step: 1, unit: '%' },
    { label: 'Cost of Funds', value: cofChange, set: setCofChange, min: -100, max: 100, step: 5, unit: 'bps' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card>
        <CardHeader><CardTitle className="text-base">Multi-Variable Controls</CardTitle></CardHeader>
        <CardContent className="space-y-6">
          {sliders.map((s) => (
            <div key={s.label}>
              <div className="flex justify-between mb-2">
                <Label className="text-sm">{s.label}</Label>
                <span className="text-sm font-mono">{s.value > 0 ? '+' : ''}{s.value} {s.unit}</span>
              </div>
              <Slider value={[s.value]} onValueChange={(v) => s.set(v[0])} min={s.min} max={s.max} step={s.step} />
            </div>
          ))}
        </CardContent>
      </Card>
      <Card className="lg:col-span-2">
        <CardHeader><CardTitle className="text-base">Combined Impact - Portfolio Level</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <ResultComparison label="Revenue" original={formatCurrency(totals.revenue, true)} simulated={formatCurrency(Math.round(newRevenue * 10) / 10, true)} delta={newRevenue - totals.revenue} isPercentage={false} />
            <ResultComparison label="Cost of Funds" original={formatCurrency(totals.costOfFunds, true)} simulated={formatCurrency(Math.round(newCoF * 10) / 10, true)} delta={newCoF - totals.costOfFunds} isPercentage={false} />
            <ResultComparison label="Net Income" original={formatCurrency(totals.netIncome, true)} simulated={formatCurrency(Math.round(newNI * 10) / 10, true)} delta={newNI - totals.netIncome} isPercentage={false} />
            <ResultComparison label="NIM" original={formatPercent(originalNim)} simulated={formatPercent(Math.round(newNim * 100) / 100)} delta={newNim - originalNim} isPercentage />
          </div>
          <div className="mt-6 p-4 rounded-lg bg-muted/50 border space-y-1">
            <p className="text-sm font-semibold">Combined Impact Summary</p>
            <p className="text-sm text-muted-foreground">
              Revenue change: <strong className={newRevenue >= totals.revenue ? 'text-teal-700 dark:text-teal-400' : 'text-rose-700 dark:text-rose-400'}>
                {formatCurrency(Math.round((newRevenue - totals.revenue) * 10) / 10, true)}
              </strong>
              {' | '}Net Income change: <strong className={newNI >= totals.netIncome ? 'text-teal-700 dark:text-teal-400' : 'text-rose-700 dark:text-rose-400'}>
                {formatCurrency(Math.round((newNI - totals.netIncome) * 10) / 10, true)}
              </strong>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// --- Monte Carlo Mode ---
function MonteCarloMode() {
  const t = useChartTheme();

  // Generate mock Monte Carlo distribution
  const mcData = useMemo(() => {
    const iterations = 1000;
    const baseMean = 180; // ₹M mean profit
    const stdDev = 35;
    const profits: number[] = [];

    // Seeded pseudo-random for consistency
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Box-Muller for normal distribution
    for (let i = 0; i < iterations; i++) {
      const u1 = rand();
      const u2 = rand();
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      profits.push(baseMean + z * stdDev);
    }

    profits.sort((a, b) => a - b);
    const var95 = profits[Math.floor(0.05 * iterations)];
    const lossCount = profits.filter((p) => p < 0).length;
    const mean = profits.reduce((s, p) => s + p, 0) / iterations;

    // Build histogram buckets
    const minP = Math.floor(profits[0] / 20) * 20;
    const maxP = Math.ceil(profits[iterations - 1] / 20) * 20;
    const buckets: { bucket: string; count: number }[] = [];
    for (let b = minP; b < maxP; b += 20) {
      const count = profits.filter((p) => p >= b && p < b + 20).length;
      buckets.push({ bucket: `${b}-${b + 20}`, count });
    }

    return { iterations, var95: Math.round(var95 * 10) / 10, probabilityOfLoss: lossCount / iterations, mean: Math.round(mean * 10) / 10, distribution: buckets };
  }, []);

  const histogramOption: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: t.tooltip.backgroundColor,
      borderColor: t.tooltip.borderColor,
      textStyle: t.tooltip.textStyle,
    },
    grid: { top: 30, left: 10, right: 16, bottom: 10, containLabel: true },
    xAxis: {
      type: 'category',
      data: mcData.distribution.map((d) => d.bucket),
      axisLine: { lineStyle: { color: t.axisLine.color } },
      axisTick: { show: false },
      axisLabel: { color: t.axisLabel.color, fontSize: 9, rotate: 45 },
      name: 'Profit Range (₹M)',
      nameLocation: 'middle',
      nameGap: 50,
      nameTextStyle: { color: t.axisLabel.color },
    },
    yAxis: {
      type: 'value',
      name: 'Frequency',
      nameTextStyle: { color: t.axisLabel.color, fontSize: 11 },
      axisLine: { show: false },
      splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
      axisLabel: { color: t.axisLabel.color },
    },
    series: [{
      type: 'bar',
      barWidth: '80%',
      itemStyle: {
        borderRadius: [2, 2, 0, 0],
        color: (params: { dataIndex: number }) => {
          const bucket = mcData.distribution[params.dataIndex].bucket;
          const midpoint = parseInt(bucket.split('-')[0]) + 10;
          if (midpoint < 0) return CHART_COLORS.rose.base;
          if (midpoint < mcData.var95) return CHART_COLORS.amber.base;
          return CHART_COLORS.teal.base;
        },
      },
      data: mcData.distribution.map((d) => d.count),
    }],
    animationDuration: 800,
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-400">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Iterations</p>
            <p className="text-2xl font-bold">{mcData.iterations.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-amber-400">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">VaR (95%)</p>
            <p className="text-2xl font-bold">₹{mcData.var95}M</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-rose-400">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Probability of Loss</p>
            <p className="text-2xl font-bold">{(mcData.probabilityOfLoss * 100).toFixed(1)}%</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-teal-400">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Mean Profit</p>
            <p className="text-2xl font-bold">₹{mcData.mean}M</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Profit Distribution Histogram (1000 iterations)</CardTitle></CardHeader>
        <CardContent>
          <ReactECharts option={histogramOption} style={{ height: 380 }} notMerge lazyUpdate />
          <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded" style={{ background: CHART_COLORS.rose.base }} /> Loss region</div>
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded" style={{ background: CHART_COLORS.amber.base }} /> Below VaR(95%)</div>
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded" style={{ background: CHART_COLORS.teal.base }} /> Above VaR(95%)</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// --- Sensitivity Analysis Mode ---
function SensitivityMode() {
  const t = useChartTheme();

  // Portfolio totals for baseline
  const totals = useMemo(() => PRODUCT_PERFORMANCE.reduce(
    (acc, p) => ({
      revenue: acc.revenue + p.revenue,
      costOfFunds: acc.costOfFunds + p.costOfFunds,
      operatingCost: acc.operatingCost + p.operatingCost,
      riskCost: acc.riskCost + p.riskCost,
      netIncome: acc.netIncome + p.netIncome,
      volume: acc.volume + p.volume,
    }),
    { revenue: 0, costOfFunds: 0, operatingCost: 0, riskCost: 0, netIncome: 0, volume: 0 },
  ), []);

  const baseProfit = totals.netIncome;

  // Sensitivity: +/- 10% change in each variable
  const variables = [
    {
      name: 'Interest Rate (+/- 100bps)',
      lowImpact: -(totals.revenue * 0.01) * 100 / baseProfit, // simplified: 1% rate change impact
      highImpact: (totals.revenue * 0.01) * 100 / baseProfit,
      lowAbsolute: -(totals.revenue * 0.01),
      highAbsolute: (totals.revenue * 0.01),
    },
    {
      name: 'Loan Balance (+/- 10%)',
      lowImpact: -(totals.revenue * 0.10 - totals.costOfFunds * 0.10) * 100 / baseProfit,
      highImpact: (totals.revenue * 0.10 - totals.costOfFunds * 0.10) * 100 / baseProfit,
      lowAbsolute: -(totals.revenue * 0.10 - totals.costOfFunds * 0.10),
      highAbsolute: (totals.revenue * 0.10 - totals.costOfFunds * 0.10),
    },
    {
      name: 'Cost of Funds (+/- 50bps)',
      lowImpact: (totals.costOfFunds * 0.005) * 100 / baseProfit, // CoF decrease = positive
      highImpact: -(totals.costOfFunds * 0.005) * 100 / baseProfit,
      lowAbsolute: totals.costOfFunds * 0.005,
      highAbsolute: -(totals.costOfFunds * 0.005),
    },
    {
      name: 'Deposits (+/- 15%)',
      lowImpact: -(totals.costOfFunds * 0.15) * 100 / baseProfit * 0.3, // partial impact
      highImpact: (totals.costOfFunds * 0.15) * 100 / baseProfit * 0.3,
      lowAbsolute: -(totals.costOfFunds * 0.15) * 0.3,
      highAbsolute: (totals.costOfFunds * 0.15) * 0.3,
    },
    {
      name: 'Fee Income (+/- 20%)',
      lowImpact: -(totals.revenue * 0.3 * 0.20) * 100 / baseProfit,
      highImpact: (totals.revenue * 0.3 * 0.20) * 100 / baseProfit,
      lowAbsolute: -(totals.revenue * 0.3 * 0.20),
      highAbsolute: (totals.revenue * 0.3 * 0.20),
    },
  ].sort((a, b) => (Math.abs(b.highImpact) + Math.abs(b.lowImpact)) - (Math.abs(a.highImpact) + Math.abs(a.lowImpact)));

  // Tornado chart (horizontal bar)
  const tornadoOption: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: t.tooltip.backgroundColor,
      borderColor: t.tooltip.borderColor,
      textStyle: t.tooltip.textStyle,
      formatter: (params: unknown) => {
        const items = params as { seriesName: string; value: number; axisValue: string }[];
        const row = items.map((i) => `${i.seriesName}: ${i.value > 0 ? '+' : ''}${i.value.toFixed(1)}%`).join('<br/>');
        return `<b>${items[0].axisValue}</b><br/>${row}`;
      },
    },
    legend: {
      bottom: 0,
      textStyle: { color: t.legend.color, fontSize: 11 },
    },
    grid: { top: 10, left: 10, right: 16, bottom: 40, containLabel: true },
    xAxis: {
      type: 'value',
      name: 'Profit Impact (%)',
      nameTextStyle: { color: t.axisLabel.color, fontSize: 11 },
      axisLine: { lineStyle: { color: t.axisLine.color } },
      splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
      axisLabel: { color: t.axisLabel.color, formatter: '{value}%' },
    },
    yAxis: {
      type: 'category',
      data: variables.map((v) => v.name),
      axisLine: { lineStyle: { color: t.axisLine.color } },
      axisTick: { show: false },
      axisLabel: { color: t.axisLabel.color, fontSize: 11 },
    },
    series: [
      {
        name: 'Downside',
        type: 'bar',
        stack: 'tornado',
        itemStyle: { color: CHART_COLORS.rose.base, borderRadius: [4, 0, 0, 4] },
        data: variables.map((v) => Math.round(Math.min(v.lowImpact, v.highImpact) * 10) / 10),
        label: {
          show: true,
          position: 'left',
          formatter: (params: unknown) => {
            const p = params as { value: number };
            return `${p.value.toFixed(1)}%`;
          },
          fontSize: 10,
          color: t.labelColor,
        },
      },
      {
        name: 'Upside',
        type: 'bar',
        stack: 'tornado',
        itemStyle: { color: CHART_COLORS.teal.base, borderRadius: [0, 4, 4, 0] },
        data: variables.map((v) => Math.round(Math.max(v.lowImpact, v.highImpact) * 10) / 10),
        label: {
          show: true,
          position: 'right',
          formatter: (params: unknown) => {
            const p = params as { value: number };
            return `+${p.value.toFixed(1)}%`;
          },
          fontSize: 10,
          color: t.labelColor,
        },
      },
    ],
    animationDuration: 800,
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle className="text-base">Tornado Chart - Variable Sensitivity on Portfolio Profit</CardTitle></CardHeader>
        <CardContent>
          <ReactECharts option={tornadoOption} style={{ height: 380 }} notMerge lazyUpdate />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Sensitivity Detail</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Variable</TableHead>
                <TableHead className="text-right">Downside Impact (₹M)</TableHead>
                <TableHead className="text-right">Upside Impact (₹M)</TableHead>
                <TableHead className="text-right">Range (₹M)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {variables.map((v) => (
                <TableRow key={v.name}>
                  <TableCell className="font-medium">{v.name}</TableCell>
                  <TableCell className="text-right tabular-nums text-rose-700 dark:text-rose-400">
                    {Math.min(v.lowAbsolute, v.highAbsolute).toFixed(1)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-teal-700 dark:text-teal-400">
                    +{Math.max(v.lowAbsolute, v.highAbsolute).toFixed(1)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums font-semibold">
                    {(Math.abs(v.highAbsolute) + Math.abs(v.lowAbsolute)).toFixed(1)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

// --- Main Simulation Page ---
export default function SimulationPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">What-If Simulation</h2>
        <p className="text-muted-foreground">5 simulation modes to stress-test pricing, portfolio, and risk scenarios</p>
      </div>

      <Tabs defaultValue="rate-change" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="rate-change">Rate Change</TabsTrigger>
          <TabsTrigger value="agri-stress">Agri Stress</TabsTrigger>
          <TabsTrigger value="multi-variable">Multi-Variable</TabsTrigger>
          <TabsTrigger value="monte-carlo">Monte Carlo</TabsTrigger>
          <TabsTrigger value="sensitivity">Sensitivity</TabsTrigger>
        </TabsList>

        <TabsContent value="rate-change">
          <RateChangeMode />
        </TabsContent>

        <TabsContent value="agri-stress">
          <AgriStressMode />
        </TabsContent>

        <TabsContent value="multi-variable">
          <MultiVariableMode />
        </TabsContent>

        <TabsContent value="monte-carlo">
          <MonteCarloMode />
        </TabsContent>

        <TabsContent value="sensitivity">
          <SensitivityMode />
        </TabsContent>
      </Tabs>
    </div>
  );
}
