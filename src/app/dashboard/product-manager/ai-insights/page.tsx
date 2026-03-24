'use client';

import { useMemo } from 'react';
import { SectionHeader } from '@/components/layout/section-header';
import { CHURN_PREDICTIONS, REVENUE_FORECASTS, ANOMALY_DETECTIONS, NIM_PREDICTIONS } from '@/data/ml-results';
import { formatPercent, formatCurrency } from '@/lib/formatters';
import { CHART_COLORS, SERIES_PALETTE } from '@/lib/chart-theme';
import { useChartTheme } from '@/hooks/use-chart-theme';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ContextBar } from '@/components/layout/context-bar';
import { PAGE_CONTEXT } from '@/config/context-questions';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

export default function AIInsightsPage() {
  const t = useChartTheme();

  // Sort churn predictions by probability descending
  const sortedChurn = useMemo(
    () => [...CHURN_PREDICTIONS].sort((a, b) => b.probability - a.probability),
    [],
  );

  // NIM Forecast chart
  const nimChartOption: EChartsOption = {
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
    grid: { top: 30, left: 10, right: 16, bottom: 40, containLabel: true },
    xAxis: {
      type: 'category',
      data: NIM_PREDICTIONS.map((n) => n.quarter.split(' (')[0]),
      axisLine: { lineStyle: { color: t.axisLine.color } },
      axisTick: { show: false },
      axisLabel: { color: t.axisLabel.color, fontSize: 10 },
      boundaryGap: false,
    },
    yAxis: {
      type: 'value',
      name: 'NIM (%)',
      min: 3.2,
      max: 3.9,
      nameTextStyle: { color: t.axisLabel.color, fontSize: 11 },
      axisLine: { show: false },
      splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
      axisLabel: { color: t.axisLabel.color, formatter: '{value}%' },
    },
    series: [
      {
        name: 'Upper Bound',
        type: 'line',
        data: NIM_PREDICTIONS.map((n) => n.upperBound),
        lineStyle: { opacity: 0 },
        itemStyle: { color: CHART_COLORS.teal.base },
        showSymbol: false,
        stack: 'confidence',
        areaStyle: { color: 'transparent' },
      },
      {
        name: 'Confidence Band',
        type: 'line',
        data: NIM_PREDICTIONS.map((n) => n.upperBound - n.lowerBound),
        lineStyle: { opacity: 0 },
        showSymbol: false,
        stack: 'confidence',
        areaStyle: { color: `${CHART_COLORS.teal.base}20` },
        itemStyle: { color: CHART_COLORS.teal.base },
      },
      {
        name: 'Predicted NIM',
        type: 'line',
        data: NIM_PREDICTIONS.map((n) => n.predictedNIM),
        smooth: true,
        lineStyle: { width: 3, color: CHART_COLORS.teal.base },
        itemStyle: { color: CHART_COLORS.teal.base },
        symbol: 'circle',
        symbolSize: 8,
        label: { show: true, formatter: '{c}%', fontWeight: 600, color: t.labelColor, position: 'top' },
      },
      {
        name: 'Lower Bound',
        type: 'line',
        data: NIM_PREDICTIONS.map((n) => n.lowerBound),
        lineStyle: { width: 1, type: 'dashed', color: CHART_COLORS.teal.light },
        itemStyle: { color: CHART_COLORS.teal.light },
        showSymbol: false,
      },
    ],
    animationDuration: 800,
  };

  // Revenue Forecast chart - one series per product with confidence bands
  const revForecastOption: EChartsOption = {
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
    grid: { top: 30, left: 10, right: 16, bottom: 40, containLabel: true },
    xAxis: {
      type: 'category',
      data: REVENUE_FORECASTS[0].forecasts.map((f) => f.month),
      axisLine: { lineStyle: { color: t.axisLine.color } },
      axisTick: { show: false },
      axisLabel: { color: t.axisLabel.color, fontSize: 10 },
      boundaryGap: false,
    },
    yAxis: {
      type: 'value',
      name: 'Revenue (₹M)',
      nameTextStyle: { color: t.axisLabel.color, fontSize: 11 },
      axisLine: { show: false },
      splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
      axisLabel: { color: t.axisLabel.color },
    },
    series: REVENUE_FORECASTS.flatMap((rf, idx) => {
      const color = SERIES_PALETTE[idx];
      return [
        {
          name: `${rf.productName} (Upper)`,
          type: 'line' as const,
          data: rf.forecasts.map((f) => f.upperBound),
          lineStyle: { opacity: 0 },
          showSymbol: false,
          stack: `band-${rf.productId}`,
          areaStyle: { color: 'transparent' },
          itemStyle: { color },
        },
        {
          name: `${rf.productName} (Band)`,
          type: 'line' as const,
          data: rf.forecasts.map((f) => f.upperBound - f.lowerBound),
          lineStyle: { opacity: 0 },
          showSymbol: false,
          stack: `band-${rf.productId}`,
          areaStyle: { color: `${color}18` },
          itemStyle: { color },
        },
        {
          name: rf.productName,
          type: 'line' as const,
          data: rf.forecasts.map((f) => f.forecast),
          smooth: true,
          lineStyle: { width: 2.5, color },
          itemStyle: { color },
          showSymbol: true,
          symbol: 'circle',
          symbolSize: 6,
        },
      ];
    }),
    animationDuration: 800,
  };

  // Model accuracy (mock metrics)
  const modelMetrics = [
    { model: 'Churn Prediction (XGBoost)', accuracy: 87.3, precision: 84.5, recall: 79.2, f1: 81.8, auc: 0.91 },
    { model: 'Revenue Forecast (ARIMA+ML)', accuracy: 92.1, precision: 89.4, recall: 91.0, f1: 90.2, auc: 0.94 },
    { model: 'NIM Predictor (LSTM)', accuracy: 88.7, precision: 86.2, recall: 85.8, f1: 86.0, auc: 0.92 },
    { model: 'Anomaly Detection (Isolation Forest)', accuracy: 91.4, precision: 88.0, recall: 82.5, f1: 85.2, auc: 0.93 },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">AI Insights</h2>
        <p className="text-muted-foreground">ML-driven predictions, forecasts, and anomaly detection</p>
      </div>

      <ContextBar question={PAGE_CONTEXT['/dashboard/product-manager/ai-insights'].question} />

      {/* Churn Prediction Table */}
      <section className="space-y-4">
        <SectionHeader title="Churn Prediction" description="Client retention risk scoring" />
        <Card>
          <CardContent className="pt-6">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Risk Level</TableHead>
                    <TableHead className="text-right">Probability</TableHead>
                    <TableHead>Top Drivers</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedChurn.map((c) => (
                    <TableRow key={c.clientId} className={c.riskLevel === 'high' ? 'bg-rose-500/5' : ''}>
                      <TableCell className="font-medium">{c.clientName}</TableCell>
                      <TableCell>
                        <Badge variant={
                          c.riskLevel === 'high' ? 'destructive' :
                          c.riskLevel === 'medium' ? 'outline' : 'default'
                        }>
                          {c.riskLevel}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="w-16 h-2 rounded-full bg-muted overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                c.probability >= 0.25 ? 'bg-rose-500' :
                                c.probability >= 0.15 ? 'bg-amber-500' : 'bg-teal-500'
                              }`}
                              style={{ width: `${c.probability * 100}%` }}
                            />
                          </div>
                          <span className="text-sm tabular-nums">{(c.probability * 100).toFixed(1)}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-0.5 text-xs text-muted-foreground">
                          {c.drivers.slice(0, 2).map((d, i) => (
                            <span key={i}>{d.factor} ({(d.contribution * 100).toFixed(0)}%)</span>
                          ))}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* NIM Forecast */}
      <section className="space-y-4">
        <SectionHeader title="NIM Forecast" description="Next 4 quarters with confidence intervals" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader><CardTitle className="text-base">Predicted NIM Trajectory</CardTitle></CardHeader>
              <CardContent>
                <ReactECharts option={nimChartOption} style={{ height: 320 }} notMerge lazyUpdate />
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader><CardTitle className="text-base">Key Drivers</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {NIM_PREDICTIONS.map((n, i) => (
                <div key={i} className="p-3 rounded-lg bg-muted/50 border">
                  <p className="text-xs font-semibold">{n.quarter.split(' (')[0]}</p>
                  <p className="text-lg font-bold mt-1">{n.predictedNIM}%</p>
                  <p className="text-xs text-muted-foreground">Range: {n.lowerBound}% - {n.upperBound}%</p>
                  <div className="mt-2 space-y-0.5">
                    {n.keyDrivers.map((d, j) => (
                      <p key={j} className="text-[11px] text-muted-foreground">- {d}</p>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Revenue Forecast */}
      <section className="space-y-4">
        <SectionHeader title="Revenue Forecast" description="6-month ahead forecast with confidence bands" />
        <Card>
          <CardHeader><CardTitle className="text-base">Entitled Product Revenue Forecast</CardTitle></CardHeader>
          <CardContent>
            <ReactECharts option={revForecastOption} style={{ height: 360 }} notMerge lazyUpdate />
          </CardContent>
        </Card>
      </section>

      {/* Model Accuracy */}
      <section className="space-y-4">
        <SectionHeader title="Model Accuracy Dashboard" />
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Model</TableHead>
                  <TableHead className="text-right">Accuracy</TableHead>
                  <TableHead className="text-right">Precision</TableHead>
                  <TableHead className="text-right">Recall</TableHead>
                  <TableHead className="text-right">F1 Score</TableHead>
                  <TableHead className="text-right">AUC-ROC</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {modelMetrics.map((m) => (
                  <TableRow key={m.model}>
                    <TableCell className="font-medium">{m.model}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      <Badge variant={m.accuracy >= 90 ? 'default' : 'outline'}>{m.accuracy}%</Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{m.precision}%</TableCell>
                    <TableCell className="text-right tabular-nums">{m.recall}%</TableCell>
                    <TableCell className="text-right tabular-nums">{m.f1}%</TableCell>
                    <TableCell className="text-right tabular-nums font-semibold">{m.auc}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>

      {/* Anomaly Detection */}
      <section className="space-y-4">
        <SectionHeader title="Anomaly Detection" description="Unusual patterns flagged by Isolation Forest model" />
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Metric</TableHead>
                  <TableHead className="text-right">Actual</TableHead>
                  <TableHead className="text-right">Expected</TableHead>
                  <TableHead className="text-right">Deviation</TableHead>
                  <TableHead>Month</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ANOMALY_DETECTIONS.map((a, i) => (
                  <TableRow key={i} className={Math.abs(a.deviationPct) > 50 ? 'bg-rose-500/5' : ''}>
                    <TableCell className="font-medium">{a.clientName}</TableCell>
                    <TableCell>{a.metric}</TableCell>
                    <TableCell className="text-right tabular-nums font-semibold">{a.actual.toLocaleString()}</TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground">{a.expected.toLocaleString()}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant={Math.abs(a.deviationPct) > 50 ? 'destructive' : 'outline'}>
                        {a.deviationPct > 0 ? '+' : ''}{a.deviationPct.toFixed(1)}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{a.month}</TableCell>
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
