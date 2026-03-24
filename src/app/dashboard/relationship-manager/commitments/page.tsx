'use client';

import { Suspense, useState, useMemo } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { SectionHeader } from '@/components/layout/section-header';
import { ContextBar } from '@/components/layout/context-bar';
import { PAGE_CONTEXT } from '@/config/context-questions';
import { getCommitmentBadgeVariant } from '@/lib/badge-helpers';
import { getCommitmentRowStatus, getRowStatusClass } from '@/lib/row-status';
import { COMMITMENTS, getCommitmentsByStatus } from '@/data/commitments';
import { CUSTOMERS } from '@/data/customers';
import { formatPercent } from '@/lib/formatters';
import { CHART_COLORS } from '@/lib/chart-theme';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import type { CommitmentStatus } from '@/types';

const STATUS_CONFIG: Record<CommitmentStatus, { label: string; badge: string; color: string }> = {
  green: { label: 'On Track', badge: 'bg-teal-500/15 text-teal-700 dark:text-teal-400', color: CHART_COLORS.positive.base },
  amber: { label: 'At Risk', badge: 'bg-amber-500/20 text-amber-700 dark:text-amber-400', color: CHART_COLORS.amber.base },
  red: { label: 'Breached', badge: 'bg-red-500/20 text-red-700 dark:text-red-400', color: CHART_COLORS.negative.base },
};

function CommitmentsContent() {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [clientFilter, setClientFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    let list = [...COMMITMENTS];
    if (statusFilter !== 'all') list = list.filter((c) => c.status === statusFilter);
    if (clientFilter !== 'all') list = list.filter((c) => c.clientId === clientFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((c) => c.clientName.toLowerCase().includes(q) || c.productName.toLowerCase().includes(q));
    }
    return list;
  }, [statusFilter, clientFilter, search]);

  // RAG summary
  const greenCount = getCommitmentsByStatus('green').length;
  const amberCount = getCommitmentsByStatus('amber').length;
  const redCount = getCommitmentsByStatus('red').length;

  // Unique clients in commitments for filter
  const uniqueClients = useMemo(() => {
    const seen = new Map<string, string>();
    COMMITMENTS.forEach((c) => { seen.set(c.clientId, c.clientName); });
    return Array.from(seen.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, []);

  // Variance chart data
  const varianceChartData = useMemo(() => {
    return [...COMMITMENTS]
      .sort((a, b) => a.variancePct - b.variancePct)
      .map((c) => ({
        name: `${c.clientName} - ${c.productName}`,
        value: c.variancePct,
        status: c.status,
      }));
  }, []);

  const varianceOption: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    grid: { top: 10, right: 30, bottom: 10, left: 200, containLabel: false },
    xAxis: {
      type: 'value',
      axisLabel: { formatter: '{value}%' },
      splitLine: { lineStyle: { type: 'dashed' } },
    },
    yAxis: {
      type: 'category',
      data: varianceChartData.map((d) => d.name),
      axisLabel: { fontSize: 10, width: 190, overflow: 'truncate' },
    },
    series: [{
      type: 'bar',
      data: varianceChartData.map((d) => ({
        value: d.value,
        itemStyle: { color: STATUS_CONFIG[d.status].color },
      })),
      barWidth: 12,
      label: {
        show: true,
        position: 'right',
        fontSize: 9,
      },
    }],
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Commitment Review</h2>
        <p className="text-muted-foreground">Track commitment compliance across clients and products</p>
      </div>

      <ContextBar question={PAGE_CONTEXT['/dashboard/relationship-manager/commitments'].question} />

      {/* RAG Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-l-4 border-l-teal-500 cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => setStatusFilter(statusFilter === 'green' ? 'all' : 'green')}>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-teal-600 dark:text-teal-400">{greenCount}</div>
            <p className="text-sm text-muted-foreground mt-1">On Track</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-amber-500 cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => setStatusFilter(statusFilter === 'amber' ? 'all' : 'amber')}>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-amber-600 dark:text-amber-400">{amberCount}</div>
            <p className="text-sm text-muted-foreground mt-1">At Risk</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-red-500 cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => setStatusFilter(statusFilter === 'red' ? 'all' : 'red')}>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-red-600 dark:text-red-400">{redCount}</div>
            <p className="text-sm text-muted-foreground mt-1">Breached</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4">
            <div className="w-48">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="green">On Track</SelectItem>
                  <SelectItem value="amber">At Risk</SelectItem>
                  <SelectItem value="red">Breached</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-56">
              <Select value={clientFilter} onValueChange={setClientFilter}>
                <SelectTrigger><SelectValue placeholder="Client" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Clients</SelectItem>
                  {uniqueClients.map(([id, name]) => (
                    <SelectItem key={id} value={id}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <Input
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Commitments Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[160px]">Client</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Metric</TableHead>
                  <TableHead className="text-right">Committed</TableHead>
                  <TableHead className="text-right">Actual</TableHead>
                  <TableHead className="text-right">Variance</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Breaches</TableHead>
                  <TableHead>Due Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((c) => (
                  <TableRow key={c.id} className={getRowStatusClass(getCommitmentRowStatus(c))}>
                    <TableCell>
                      <Link
                        href={`/dashboard/relationship-manager/client-360?client=${c.clientId}`}
                        className="font-medium text-primary hover:underline"
                      >
                        {c.clientName}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm">{c.productName}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{c.metric}</TableCell>
                    <TableCell className="text-right tabular-nums">{c.committedValue}</TableCell>
                    <TableCell className="text-right tabular-nums">{c.actualValue}</TableCell>
                    <TableCell className={`text-right tabular-nums font-medium ${
                      c.status === 'green' ? 'text-teal-600 dark:text-teal-400' :
                      c.status === 'amber' ? 'text-amber-600 dark:text-amber-400' :
                      'text-red-600 dark:text-red-400'
                    }`}>
                      {c.variancePct > 0 ? '+' : ''}{c.variancePct.toFixed(1)}%
                    </TableCell>
                    <TableCell>
                      <Badge variant={getCommitmentBadgeVariant(c.status)}>
                        {STATUS_CONFIG[c.status].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      {c.breachCount > 0 ? (
                        <span className="text-red-600 dark:text-red-400 font-medium">{c.breachCount}</span>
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

      {/* Variance Chart */}
      <SectionHeader title="Commitment Variance" description="All commitments sorted by variance" />
      <Card>
        <CardContent className="pt-6">
          <ReactECharts option={varianceOption} style={{ height: Math.max(400, COMMITMENTS.length * 28) }} notMerge lazyUpdate />
        </CardContent>
      </Card>
    </div>
  );
}

export default function CommitmentsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-muted-foreground">Loading commitments...</div>}>
      <CommitmentsContent />
    </Suspense>
  );
}
