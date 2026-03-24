'use client';

import { Suspense, useState } from 'react';
import { DashboardSkeleton } from '@/components/layout/dashboard-skeleton';
import { SectionHeader } from '@/components/layout/section-header';
import { InsightBanner } from '@/components/layout/insight-banner';
import { ContextBar } from '@/components/layout/context-bar';
import { PAGE_CONTEXT } from '@/config/context-questions';
import { COMMITMENTS } from '@/data/commitments';
import { formatCurrency, formatPercent } from '@/lib/formatters';
import { getCommitmentRowStatus, getRowStatusClass } from '@/lib/row-status';
import { CHART_COLORS, SERIES_PALETTE } from '@/lib/chart-theme';
import { useChartTheme } from '@/hooks/use-chart-theme';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { AlertTriangle, CheckCircle, AlertCircle, ShieldAlert } from 'lucide-react';

function CommitmentsContent() {
  const t = useChartTheme();
  const [filterProduct, setFilterProduct] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const greenCount = COMMITMENTS.filter(c => c.status === 'green').length;
  const amberCount = COMMITMENTS.filter(c => c.status === 'amber').length;
  const redCount = COMMITMENTS.filter(c => c.status === 'red').length;
  const total = COMMITMENTS.length;

  // Filtered commitments
  const filtered = COMMITMENTS.filter(c => {
    if (filterProduct !== 'all' && c.productId !== filterProduct) return false;
    if (filterStatus !== 'all' && c.status !== filterStatus) return false;
    return true;
  });

  // Unique products for filter
  const productIds = [...new Set(COMMITMENTS.map(c => c.productId))];

  // Breach pattern analysis - breaches by product
  const breachByProduct = COMMITMENTS.reduce((acc, c) => {
    if (c.breachCount > 0) {
      acc[c.productName] = (acc[c.productName] || 0) + c.breachCount;
    }
    return acc;
  }, {} as Record<string, number>);

  const breachChartData = Object.entries(breachByProduct)
    .sort((a, b) => b[1] - a[1]);

  const breachOption: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      ...t.tooltip,
    },
    grid: { top: 20, left: 60, right: 30, bottom: 40 },
    xAxis: {
      type: 'category',
      data: breachChartData.map(d => d[0]),
      axisLabel: { color: t.axisLabel.color, fontSize: 11 },
      axisLine: { lineStyle: { color: t.axisLine.color } },
    },
    yAxis: {
      type: 'value',
      name: 'Breaches',
      nameTextStyle: { color: t.axisLabel.color },
      axisLabel: { color: t.axisLabel.color },
      splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
    },
    series: [{
      type: 'bar',
      data: breachChartData.map((d, i) => ({
        value: d[1],
        itemStyle: {
          color: SERIES_PALETTE[i % SERIES_PALETTE.length],
          borderRadius: [4, 4, 0, 0],
        },
      })),
      barWidth: 40,
      label: {
        show: true,
        position: 'top',
        color: t.labelColor,
        fontWeight: 600,
      },
    }],
    animationDuration: 800,
  };

  // Escalation view - critical breaches
  const criticalBreaches = COMMITMENTS.filter(
    c => c.status === 'red' && c.breachCount >= 2
  ).sort((a, b) => b.breachCount - a.breachCount);

  const statusBadge = (status: string) => {
    switch (status) {
      case 'green':
        return <Badge className="bg-teal-500/15 text-teal-700 dark:text-teal-400 border-teal-500/30">Green</Badge>;
      case 'amber':
        return <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30">Amber</Badge>;
      case 'red':
        return <Badge className="bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30">Red</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const insights = [
    `${greenCount} commitments on track (${Math.round(greenCount / total * 100)}%), ${amberCount} at risk (${Math.round(amberCount / total * 100)}%), ${redCount} breached (${Math.round(redCount / total * 100)}%)`,
    criticalBreaches.length > 0
      ? `${criticalBreaches.length} critical escalations requiring group-level attention — ${criticalBreaches[0].clientName} has ${criticalBreaches[0].breachCount} breaches`
      : 'No critical escalations at this time',
    `${breachChartData[0]?.[0] || 'N/A'} has the most breaches (${breachChartData[0]?.[1] || 0} total across clients)`,
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">PGM Commitment Review</h2>
        <p className="text-muted-foreground">Group-Level Commitment Health & Escalation View</p>
      </div>

      <ContextBar question={PAGE_CONTEXT['/dashboard/group/commitments'].question} />

      <InsightBanner insights={insights} />

      <section className="space-y-4">
        <SectionHeader title="RAG Summary" />
        <div className="grid grid-cols-3 gap-4">
          <Card className="border-l-4 border-l-teal-500/60">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-teal-500/10">
                  <CheckCircle className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-teal-700 dark:text-teal-400">{greenCount}</p>
                  <p className="text-sm text-muted-foreground">Green — On Track</p>
                  <p className="text-xs text-muted-foreground">{Math.round(greenCount / total * 100)}% of commitments</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-amber-500/60">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-amber-500/10">
                  <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-amber-700 dark:text-amber-400">{amberCount}</p>
                  <p className="text-sm text-muted-foreground">Amber — At Risk</p>
                  <p className="text-xs text-muted-foreground">{Math.round(amberCount / total * 100)}% of commitments</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-rose-500/60">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-rose-500/10">
                  <AlertCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-rose-700 dark:text-rose-400">{redCount}</p>
                  <p className="text-sm text-muted-foreground">Red — Breached</p>
                  <p className="text-xs text-muted-foreground">{Math.round(redCount / total * 100)}% of commitments</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeader title="Commitments Table" description="Filter by product and status" />
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between flex-wrap gap-3">
              <CardTitle className="text-base">All Commitments ({filtered.length})</CardTitle>
              <div className="flex gap-2">
                <Select value={filterProduct} onValueChange={setFilterProduct}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Product" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Products</SelectItem>
                    {productIds.map(pid => (
                      <SelectItem key={pid} value={pid}>{pid}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="green">Green</SelectItem>
                    <SelectItem value="amber">Amber</SelectItem>
                    <SelectItem value="red">Red</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Metric</TableHead>
                  <TableHead className="text-right">Committed</TableHead>
                  <TableHead className="text-right">Actual</TableHead>
                  <TableHead className="text-right">Variance</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-right">Breaches</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((c) => (
                  <TableRow key={c.id} className={getRowStatusClass(getCommitmentRowStatus(c))}>
                    <TableCell className="font-medium">{c.clientName}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">{c.productName}</Badge>
                    </TableCell>
                    <TableCell className="text-sm">{c.metric}</TableCell>
                    <TableCell className="text-right tabular-nums">{c.committedValue}</TableCell>
                    <TableCell className="text-right tabular-nums">{c.actualValue}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      <span className={c.variancePct < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-teal-600 dark:text-teal-400'}>
                        {c.variancePct > 0 ? '+' : ''}{c.variancePct.toFixed(1)}%
                      </span>
                    </TableCell>
                    <TableCell className="text-center">{statusBadge(c.status)}</TableCell>
                    <TableCell className="text-right">
                      {c.breachCount > 0 ? (
                        <span className="font-semibold text-rose-600 dark:text-rose-400">{c.breachCount}</span>
                      ) : (
                        <span className="text-muted-foreground">0</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <SectionHeader title="Breach Pattern Analysis" description="Products with the most commitment breaches" />
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Breaches by Product</CardTitle>
          </CardHeader>
          <CardContent>
            <ReactECharts option={breachOption} style={{ height: 300 }} notMerge lazyUpdate />
          </CardContent>
        </Card>
      </section>

      {criticalBreaches.length > 0 && (
        <section className="space-y-4">
          <SectionHeader title="Escalation View" description="Critical breaches requiring group-level attention" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {criticalBreaches.map((c) => (
              <Card key={c.id} className="border-l-4 border-l-rose-500">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-rose-500/10 mt-0.5">
                      <ShieldAlert className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                    </div>
                    <div className="min-w-0 space-y-2">
                      <div>
                        <p className="font-semibold text-sm">{c.clientName}</p>
                        <p className="text-xs text-muted-foreground">{c.productName} — {c.metric}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                        <div>
                          <span className="text-muted-foreground">Committed:</span>
                          <span className="ml-1 font-medium">{c.committedValue}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Actual:</span>
                          <span className="ml-1 font-medium text-rose-600 dark:text-rose-400">{c.actualValue}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Variance:</span>
                          <span className="ml-1 font-semibold text-rose-600 dark:text-rose-400">{c.variancePct.toFixed(1)}%</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Breaches:</span>
                          <span className="ml-1 font-bold text-rose-600 dark:text-rose-400">{c.breachCount}</span>
                        </div>
                      </div>
                      <div className="pt-1">
                        <Badge className="bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30 text-[10px]">
                          ESCALATION REQUIRED
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function GroupCommitments() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <CommitmentsContent />
    </Suspense>
  );
}
