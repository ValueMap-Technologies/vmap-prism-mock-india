'use client';

import { useMemo } from 'react';
import { SectionHeader } from '@/components/layout/section-header';
import { COMMITMENTS } from '@/data/commitments';
import { formatPercent } from '@/lib/formatters';
import { CHART_COLORS } from '@/lib/chart-theme';
import { useChartTheme } from '@/hooks/use-chart-theme';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ContextBar } from '@/components/layout/context-bar';
import { PAGE_CONTEXT } from '@/config/context-questions';
import { getCommitmentBadgeVariant } from '@/lib/badge-helpers';
import { getCommitmentRowStatus, getRowStatusClass } from '@/lib/row-status';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

export default function CommitmentReviewPage() {
  const t = useChartTheme();

  const greenCount = COMMITMENTS.filter((c) => c.status === 'green').length;
  const amberCount = COMMITMENTS.filter((c) => c.status === 'amber').length;
  const redCount = COMMITMENTS.filter((c) => c.status === 'red').length;

  // Sort: red first, then amber, then green
  const sortedCommitments = useMemo(() => {
    const order = { red: 0, amber: 1, green: 2 };
    return [...COMMITMENTS].sort((a, b) => order[a.status] - order[b.status]);
  }, []);

  // Variance analysis chart - committed vs actual for all commitments
  const varianceOption: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: t.tooltip.backgroundColor,
      borderColor: t.tooltip.borderColor,
      textStyle: t.tooltip.textStyle,
    },
    legend: {
      bottom: 0,
      textStyle: { color: t.legend.color, fontSize: 11 },
      itemWidth: 16,
      itemHeight: 10,
    },
    grid: { top: 20, left: 10, right: 16, bottom: 40, containLabel: true },
    xAxis: {
      type: 'category',
      data: sortedCommitments.map((c) => `${c.clientName.split(' ')[0]}\n(${c.productId})`),
      axisLine: { lineStyle: { color: t.axisLine.color } },
      axisTick: { show: false },
      axisLabel: { color: t.axisLabel.color, fontSize: 9, interval: 0, rotate: 30 },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
      axisLabel: { color: t.axisLabel.color },
    },
    series: [
      {
        name: 'Committed',
        type: 'bar',
        barWidth: '30%',
        barGap: '10%',
        itemStyle: { borderRadius: [4, 4, 0, 0], color: CHART_COLORS.blue.base },
        data: sortedCommitments.map((c) => c.committedValue),
      },
      {
        name: 'Actual',
        type: 'bar',
        barWidth: '30%',
        itemStyle: { borderRadius: [4, 4, 0, 0] },
        data: sortedCommitments.map((c) => ({
          value: c.actualValue,
          itemStyle: {
            color: c.status === 'green' ? CHART_COLORS.teal.base :
                   c.status === 'amber' ? CHART_COLORS.amber.base :
                   CHART_COLORS.rose.base,
          },
        })),
      },
    ],
    animationDuration: 800,
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Commitment Review</h2>
        <p className="text-muted-foreground">RAG status monitoring, breach analysis, and variance tracking</p>
      </div>

      <ContextBar question={PAGE_CONTEXT['/dashboard/product-manager/commitments'].question} />

      {/* RAG Summary Cards */}
      <section className="space-y-4">
        <SectionHeader title="RAG Status Summary" />
        <div className="grid grid-cols-3 gap-4">
          <Card className="border-l-4 border-l-teal-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Green</p>
                  <p className="text-3xl font-bold text-teal-700 dark:text-teal-400">{greenCount}</p>
                  <p className="text-xs text-muted-foreground mt-1">On track or ahead</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center">
                  <div className="h-6 w-6 rounded-full bg-teal-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-amber-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Amber</p>
                  <p className="text-3xl font-bold text-amber-700 dark:text-amber-400">{amberCount}</p>
                  <p className="text-xs text-muted-foreground mt-1">Watchlist - minor variance</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                  <div className="h-6 w-6 rounded-full bg-amber-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-rose-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Red</p>
                  <p className="text-3xl font-bold text-rose-700 dark:text-rose-400">{redCount}</p>
                  <p className="text-xs text-muted-foreground mt-1">Breached - action required</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center">
                  <div className="h-6 w-6 rounded-full bg-rose-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Variance Analysis Chart */}
      <section className="space-y-4">
        <SectionHeader title="Variance Analysis" description="Committed vs Actual across all commitments" />
        <Card>
          <CardHeader><CardTitle className="text-base">Committed vs Actual</CardTitle></CardHeader>
          <CardContent>
            <ReactECharts option={varianceOption} style={{ height: 360 }} notMerge lazyUpdate />
          </CardContent>
        </Card>
      </section>

      {/* Commitments Table */}
      <section className="space-y-4">
        <SectionHeader title="All Commitments" description="Sorted by severity (Red first)" />
        <Card>
          <CardContent className="pt-6">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Status</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Metric</TableHead>
                    <TableHead className="text-right">Committed</TableHead>
                    <TableHead className="text-right">Actual</TableHead>
                    <TableHead className="text-right">Variance</TableHead>
                    <TableHead className="text-right">Var %</TableHead>
                    <TableHead className="text-right">Breaches</TableHead>
                    <TableHead>Due Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedCommitments.map((c) => (
                    <TableRow key={c.id} className={getRowStatusClass(getCommitmentRowStatus(c))}>
                      <TableCell>
                        <Badge variant={getCommitmentBadgeVariant(c.status)}>
                          {c.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{c.clientName}</TableCell>
                      <TableCell><Badge variant="outline">{c.productName}</Badge></TableCell>
                      <TableCell className="text-sm">{c.metric}</TableCell>
                      <TableCell className="text-right tabular-nums">{c.committedValue}</TableCell>
                      <TableCell className="text-right tabular-nums font-semibold">{c.actualValue}</TableCell>
                      <TableCell className="text-right">
                        <span className={`tabular-nums font-medium ${
                          c.variance >= 0 ? 'text-teal-700 dark:text-teal-400' : 'text-rose-700 dark:text-rose-400'
                        }`}>
                          {c.variance >= 0 ? '+' : ''}{c.variance}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={
                          c.status === 'red' ? 'destructive' :
                          c.status === 'amber' ? 'outline' : 'default'
                        }>
                          {c.variancePct >= 0 ? '+' : ''}{c.variancePct}%
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {c.breachCount > 0 ? (
                          <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400 text-xs font-bold">
                            {c.breachCount}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">0</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{c.dueDate}</TableCell>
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
