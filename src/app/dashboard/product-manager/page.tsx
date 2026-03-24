'use client';

import { useState, useMemo } from 'react';
import { KPICard } from '@/components/charts/kpi-card';
import { SectionHeader } from '@/components/layout/section-header';
import { CUSTOMERS } from '@/data/customers';
import { PRODUCT_PERFORMANCE } from '@/data/product-performance';
import { formatCurrency, formatPercent } from '@/lib/formatters';
import { CHART_COLORS, SERIES_PALETTE } from '@/lib/chart-theme';
import { useChartTheme } from '@/hooks/use-chart-theme';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MetricCell } from '@/components/ui/metric-cell';
import { ARCHETYPE_LABELS } from '@/types';
import type { SeasonalArchetype } from '@/types';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { ContextBar } from '@/components/layout/context-bar';
import { InsightCaption } from '@/components/charts/insight-caption';
import { PAGE_CONTEXT } from '@/config/context-questions';
import { getCustomerRowStatus, getRowStatusClass } from '@/lib/row-status';
import { getRiskBadgeVariant, getSMABadgeVariant } from '@/lib/badge-helpers';

const ARCHETYPE_OPTIONS: { value: string; label: string }[] = [
  { value: 'all', label: 'All Archetypes' },
  ...Object.entries(ARCHETYPE_LABELS).map(([k, v]) => ({ value: k, label: v })),
];

const INDUSTRY_OPTIONS = (() => {
  const industries = [...new Set(CUSTOMERS.map((c) => c.industry))].sort();
  return [{ value: 'all', label: 'All Industries' }, ...industries.map((i) => ({ value: i, label: i }))];
})();

export default function PortfolioOverviewPage() {
  const t = useChartTheme();
  const [archetypeFilter, setArchetypeFilter] = useState('all');
  const [industryFilter, setIndustryFilter] = useState('all');

  // Aggregate KPIs
  const totalAUM = useMemo(() => PRODUCT_PERFORMANCE.reduce((s, p) => s + p.volume, 0), []);
  const totalRevenue = useMemo(() => PRODUCT_PERFORMANCE.reduce((s, p) => s + p.revenue, 0), []);
  const avgNIM = useMemo(() => {
    const total = PRODUCT_PERFORMANCE.reduce((s, p) => s + p.nim * p.revenue, 0);
    return total / totalRevenue;
  }, [totalRevenue]);
  const avgRAROC = useMemo(() => {
    const total = PRODUCT_PERFORMANCE.reduce((s, p) => s + p.raroc * p.revenue, 0);
    return total / totalRevenue;
  }, [totalRevenue]);

  // Archetype distribution
  const archetypeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of CUSTOMERS) {
      counts[c.archetype] = (counts[c.archetype] || 0) + 1;
    }
    return Object.entries(ARCHETYPE_LABELS).map(([key, label]) => ({
      name: label,
      value: counts[key] || 0,
    }));
  }, []);

  // Industry distribution
  const industryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of CUSTOMERS) {
      counts[c.industry] = (counts[c.industry] || 0) + 1;
    }
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, []);

  // Filtered customers
  const filteredCustomers = useMemo(() => {
    return CUSTOMERS.filter((c) => {
      if (archetypeFilter !== 'all' && c.archetype !== archetypeFilter) return false;
      if (industryFilter !== 'all' && c.industry !== industryFilter) return false;
      return true;
    }).sort((a, b) => b.totalRevenue - a.totalRevenue);
  }, [archetypeFilter, industryFilter]);

  const archetypePieOption: EChartsOption = {
    tooltip: {
      trigger: 'item',
      backgroundColor: t.tooltip.backgroundColor,
      borderColor: t.tooltip.borderColor,
      textStyle: t.tooltip.textStyle,
    },
    legend: {
      bottom: 0,
      textStyle: { color: t.legend.color, fontSize: 11 },
      itemWidth: 12,
      itemHeight: 12,
    },
    series: [{
      type: 'pie',
      radius: ['35%', '65%'],
      center: ['50%', '45%'],
      avoidLabelOverlap: true,
      itemStyle: { borderRadius: 6, borderColor: t.pieBorderColor, borderWidth: 2 },
      label: { show: false },
      emphasis: { label: { show: true, fontSize: 13, fontWeight: 'bold' } },
      data: archetypeCounts.map((d, i) => ({
        ...d,
        itemStyle: { color: SERIES_PALETTE[i % SERIES_PALETTE.length] },
      })),
    }],
  };

  const industryPieOption: EChartsOption = {
    tooltip: {
      trigger: 'item',
      backgroundColor: t.tooltip.backgroundColor,
      borderColor: t.tooltip.borderColor,
      textStyle: t.tooltip.textStyle,
    },
    legend: {
      bottom: 0,
      textStyle: { color: t.legend.color, fontSize: 11 },
      itemWidth: 12,
      itemHeight: 12,
      type: 'scroll',
    },
    series: [{
      type: 'pie',
      radius: ['35%', '65%'],
      center: ['50%', '45%'],
      avoidLabelOverlap: true,
      itemStyle: { borderRadius: 6, borderColor: t.pieBorderColor, borderWidth: 2 },
      label: { show: false },
      emphasis: { label: { show: true, fontSize: 13, fontWeight: 'bold' } },
      data: industryCounts.map((d, i) => ({
        ...d,
        itemStyle: { color: SERIES_PALETTE[i % SERIES_PALETTE.length] },
      })),
    }],
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Portfolio Overview</h2>
        <p className="text-muted-foreground">SME portfolio snapshot across all products and clients</p>
      </div>

      <ContextBar
        question={PAGE_CONTEXT['/dashboard/product-manager']?.question ?? ''}
        badges={[
          { label: 'SME Products' },
          { label: 'FY25-26' },
        ]}
      />

      {/* KPIs */}
      <section className="space-y-4">
        <SectionHeader title="Key Metrics" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <KPICard title="Total AUM" value={`₹${Math.round(totalAUM)}Cr`} change="+6.2%" trend="up" trendPositive index={0} />
          <KPICard title="Total Revenue" value={formatCurrency(totalRevenue, true)} change="+5.8%" trend="up" trendPositive index={1} />
          <KPICard title="Portfolio NIM" value={formatPercent(avgNIM)} change="+12 bps" trend="up" trendPositive gauge={{ value: avgNIM, max: 10, thresholds: [2, 3] }} index={2} />
          <KPICard title="Portfolio RAROC" value={formatPercent(avgRAROC)} change="+8 bps" trend="up" trendPositive gauge={{ value: avgRAROC, max: 30, thresholds: [10, 15] }} index={3} />
        </div>
      </section>

      {/* Distribution Charts */}
      <section className="space-y-4">
        <SectionHeader title="Client Distribution" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader><CardTitle className="text-base">By Archetype</CardTitle></CardHeader>
            <CardContent>
              <ReactECharts option={archetypePieOption} style={{ height: 300 }} notMerge lazyUpdate />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">By Industry</CardTitle></CardHeader>
            <CardContent>
              <ReactECharts option={industryPieOption} style={{ height: 300 }} notMerge lazyUpdate />
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Client Table */}
      <section className="space-y-4">
        <SectionHeader title="SME Client List" />
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between flex-wrap gap-3">
              <CardTitle className="text-base">All SME Clients ({filteredCustomers.length})</CardTitle>
              <div className="flex gap-2">
                <Select value={archetypeFilter} onValueChange={setArchetypeFilter}>
                  <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ARCHETYPE_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={industryFilter} onValueChange={setIndustryFilter}>
                  <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {INDUSTRY_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Industry</TableHead>
                    <TableHead>Archetype</TableHead>
                    <TableHead>Risk Band</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">RAROC</TableHead>
                    <TableHead className="text-right">NIM</TableHead>
                    <TableHead>Products</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCustomers.map((c) => (
                    <TableRow key={c.id} className={getRowStatusClass(getCustomerRowStatus(c))}>
                      <TableCell className="font-medium">{c.name}</TableCell>
                      <TableCell className="text-sm">{c.industry}</TableCell>
                      <TableCell>
                        <Badge variant="seasonal">{ARCHETYPE_LABELS[c.archetype]}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getRiskBadgeVariant(c.riskBand)}>{c.riskBand}</Badge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{formatCurrency(c.totalRevenue, true)}</TableCell>
                      <TableCell className="text-right">
                        <MetricCell value={c.raroc} formatted={formatPercent(c.raroc)} thresholds={[10, 15]} />
                      </TableCell>
                      <TableCell className="text-right">
                        <MetricCell value={c.nim} formatted={formatPercent(c.nim)} thresholds={[2, 3]} />
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {c.products.map((p) => (
                            <Badge key={p} variant="outline" className="text-[10px] px-1.5">{p}</Badge>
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
    </div>
  );
}
