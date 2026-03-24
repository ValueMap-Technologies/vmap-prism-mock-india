'use client';

import { useMemo } from 'react';
import { SectionHeader } from '@/components/layout/section-header';
import { SEASONAL_PATTERNS } from '@/data/seasonal';
import { CUSTOMERS } from '@/data/customers';
import { ARCHETYPE_LABELS, ARCHETYPE_DESCRIPTIONS } from '@/types';
import type { SeasonalArchetype } from '@/types';
import { CHART_COLORS, SERIES_PALETTE } from '@/lib/chart-theme';
import { useChartTheme } from '@/hooks/use-chart-theme';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ContextBar } from '@/components/layout/context-bar';
import { PAGE_CONTEXT } from '@/config/context-questions';
import { getArchetypeBadgeVariant } from '@/lib/badge-helpers';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

const MONTH_LABELS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];

export default function SeasonalPatternPage() {
  const t = useChartTheme();

  // Radar chart option per archetype
  const radarOptions = useMemo(() => {
    return SEASONAL_PATTERNS.map((pattern, idx) => {
      const option: EChartsOption = {
        tooltip: {
          trigger: 'item',
          backgroundColor: t.tooltip.backgroundColor,
          borderColor: t.tooltip.borderColor,
          textStyle: t.tooltip.textStyle,
        },
        radar: {
          indicator: MONTH_LABELS.map((m) => ({ name: m, max: 1.5 })),
          shape: 'polygon',
          splitNumber: 4,
          axisName: { color: t.axisLabel.color, fontSize: 10 },
          splitLine: { lineStyle: { color: t.splitLine.color } },
          splitArea: { areaStyle: { color: ['transparent'] } },
          axisLine: { lineStyle: { color: t.splitLine.color } },
        },
        series: [{
          type: 'radar',
          data: [{
            value: pattern.monthlyIndices,
            name: ARCHETYPE_LABELS[pattern.archetype],
            areaStyle: { color: `${SERIES_PALETTE[idx]}30` },
            lineStyle: { color: SERIES_PALETTE[idx], width: 2 },
            itemStyle: { color: SERIES_PALETTE[idx] },
          }],
        }],
      };
      return { archetype: pattern.archetype, option };
    });
  }, [t]);

  // Stress test: normal vs disrupted (monsoon disruption for harvest-depositor)
  const harvestPattern = SEASONAL_PATTERNS.find((p) => p.archetype === 'harvest-depositor')!;
  const normalIndices = harvestPattern.monthlyIndices;
  // Disrupted: monsoon months (Jun, Jul, Aug = indices 2,3,4) drop significantly, recovery delayed
  const disruptedIndices = normalIndices.map((v, i) => {
    if (i >= 2 && i <= 4) return Math.round(v * 0.6 * 100) / 100; // 40% drop in monsoon
    if (i >= 5 && i <= 6) return Math.round(v * 0.85 * 100) / 100; // delayed recovery
    if (i >= 7 && i <= 9) return Math.round(v * 0.92 * 100) / 100; // partial recovery
    return v;
  });

  const stressTestOption: EChartsOption = {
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
      data: MONTH_LABELS,
      axisLine: { lineStyle: { color: t.axisLine.color } },
      axisTick: { show: false },
      axisLabel: { color: t.axisLabel.color, fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      name: 'Seasonal Index',
      nameTextStyle: { color: t.axisLabel.color, fontSize: 11 },
      min: 0.3,
      max: 1.4,
      axisLine: { show: false },
      splitLine: { lineStyle: { color: t.splitLine.color, type: t.splitLine.type } },
      axisLabel: { color: t.axisLabel.color },
    },
    series: [
      {
        name: 'Normal',
        type: 'bar',
        barWidth: '30%',
        barGap: '10%',
        itemStyle: { borderRadius: [4, 4, 0, 0], color: CHART_COLORS.teal.base },
        data: normalIndices,
      },
      {
        name: 'Monsoon Disrupted',
        type: 'bar',
        barWidth: '30%',
        itemStyle: { borderRadius: [4, 4, 0, 0], color: CHART_COLORS.rose.base },
        data: disruptedIndices,
      },
    ],
    animationDuration: 800,
  };

  // Seasonal heatmap: 5 archetypes x 12 months
  const heatmapData = useMemo(() => {
    const data: [number, number, number][] = [];
    SEASONAL_PATTERNS.forEach((pattern, row) => {
      pattern.monthlyIndices.forEach((val, col) => {
        data.push([col, row, val]);
      });
    });
    return data;
  }, []);

  const heatmapOption: EChartsOption = {
    tooltip: {
      backgroundColor: t.tooltip.backgroundColor,
      borderColor: t.tooltip.borderColor,
      textStyle: t.tooltip.textStyle,
      formatter: (params: unknown) => {
        const p = params as { value: [number, number, number] };
        const archetype = SEASONAL_PATTERNS[p.value[1]].archetype;
        return `<div style="font-weight:600">${ARCHETYPE_LABELS[archetype]}</div>
          <div>${MONTH_LABELS[p.value[0]]}: <b>${p.value[2].toFixed(2)}</b></div>`;
      },
    },
    grid: { top: 10, left: 140, right: 40, bottom: 40 },
    xAxis: {
      type: 'category',
      data: MONTH_LABELS,
      axisLine: { lineStyle: { color: t.axisLine.color } },
      axisTick: { show: false },
      axisLabel: { color: t.axisLabel.color, fontSize: 11 },
      splitArea: { show: true },
    },
    yAxis: {
      type: 'category',
      data: SEASONAL_PATTERNS.map((p) => ARCHETYPE_LABELS[p.archetype]),
      axisLine: { lineStyle: { color: t.axisLine.color } },
      axisTick: { show: false },
      axisLabel: { color: t.axisLabel.color, fontSize: 10 },
    },
    visualMap: {
      min: 0.7,
      max: 1.3,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: 0,
      inRange: {
        color: [CHART_COLORS.rose.light, '#f5f5f5', CHART_COLORS.teal.light],
      },
      textStyle: { color: t.axisLabel.color },
    },
    series: [{
      type: 'heatmap',
      data: heatmapData,
      label: {
        show: true,
        fontSize: 10,
        color: t.labelColor,
        formatter: (params: unknown) => {
          const p = params as { value: [number, number, number] };
          return p.value[2].toFixed(2);
        },
      },
      emphasis: {
        itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.15)' },
      },
    }],
  };

  // Archetype detail cards
  const archetypeDetails = useMemo(() => {
    return SEASONAL_PATTERNS.map((pattern) => {
      const clients = CUSTOMERS.filter((c) => c.archetype === pattern.archetype);
      const industries = [...new Set(clients.map((c) => c.industry))];
      return {
        archetype: pattern.archetype,
        label: ARCHETYPE_LABELS[pattern.archetype],
        description: ARCHETYPE_DESCRIPTIONS[pattern.archetype],
        peakMonths: pattern.peakMonths,
        troughMonths: pattern.troughMonths,
        amplitude: pattern.amplitude,
        clientCount: clients.length,
        industries,
      };
    });
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Seasonal Pattern View</h2>
        <p className="text-muted-foreground">Archetype fingerprints, stress scenarios, and seasonal heatmaps</p>
      </div>

      <ContextBar question={PAGE_CONTEXT['/dashboard/product-manager/seasonal'].question} />

      {/* Archetype Radar Charts */}
      <section className="space-y-4">
        <SectionHeader title="Archetype Fingerprints" description="Monthly seasonal indices per archetype" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {radarOptions.map(({ archetype, option }) => (
            <Card key={archetype}>
              <CardHeader className="pb-2">
                <Badge variant={getArchetypeBadgeVariant(archetype)}>{ARCHETYPE_LABELS[archetype]}</Badge>
              </CardHeader>
              <CardContent>
                <ReactECharts option={option} style={{ height: 220 }} notMerge lazyUpdate />
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Stress Test */}
      <section className="space-y-4">
        <SectionHeader title="Stress Test Comparison" description="Harvest Depositor: Normal vs Monsoon Disrupted" />
        <Card>
          <CardHeader><CardTitle className="text-base">Harvest Depositor - Normal vs Monsoon Disrupted</CardTitle></CardHeader>
          <CardContent>
            <ReactECharts option={stressTestOption} style={{ height: 320 }} notMerge lazyUpdate />
          </CardContent>
        </Card>
      </section>

      {/* Seasonal Heatmap */}
      <section className="space-y-4">
        <SectionHeader title="Seasonal Heatmap" description="All archetypes x 12 months (color = seasonal index)" />
        <Card>
          <CardHeader><CardTitle className="text-base">Seasonal Index Heatmap</CardTitle></CardHeader>
          <CardContent>
            <ReactECharts option={heatmapOption} style={{ height: 300 }} notMerge lazyUpdate />
          </CardContent>
        </Card>
      </section>

      {/* Archetype Detail Cards */}
      <section className="space-y-4">
        <SectionHeader title="Archetype Details" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {archetypeDetails.map((d, idx) => (
            <Card key={d.archetype}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <Badge variant={getArchetypeBadgeVariant(d.archetype)}>{d.label}</Badge>
                  <Badge variant="outline">{d.clientCount} clients</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">{d.description}</p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Peak Months</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {d.peakMonths.map((m) => (
                        <Badge key={m} className="bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400 text-[10px]">{m}</Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Trough Months</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {d.troughMonths.map((m) => (
                        <Badge key={m} className="bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400 text-[10px]">{m}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Amplitude</p>
                  <p className="text-sm font-semibold">{(d.amplitude * 100).toFixed(0)}%</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Industries</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {d.industries.map((ind) => (
                      <Badge key={ind} variant="outline" className="text-[10px]">{ind}</Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
