'use client';

import { Suspense, useState, useMemo } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CUSTOMERS } from '@/data/customers';
import { formatCurrency, formatPercent } from '@/lib/formatters';
import { ContextBar } from '@/components/layout/context-bar';
import { PAGE_CONTEXT } from '@/config/context-questions';
import { getArchetypeBadgeVariant, getRiskBadgeVariant, getSMABadgeVariant } from '@/lib/badge-helpers';
import { ARCHETYPE_LABELS } from '@/types';
import type { SeasonalArchetype } from '@/types';

const SMA_LABELS: Record<string, string> = {
  regular: 'Regular',
  'sma-0': 'SMA-0',
  'sma-1': 'SMA-1',
  'sma-2': 'SMA-2',
};

type SortKey = 'revenue' | 'raroc' | 'nim' | 'riskBand';

function PortfolioContent() {
  const [archetypeFilter, setArchetypeFilter] = useState<string>('all');
  const [riskFilter, setRiskFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('revenue');

  const riskOrder: Record<string, number> = { A: 1, 'A-': 2, 'BBB+': 3, BBB: 4, 'BBB-': 5 };

  const filtered = useMemo(() => {
    let list = [...CUSTOMERS];
    if (archetypeFilter !== 'all') list = list.filter((c) => c.archetype === archetypeFilter);
    if (riskFilter !== 'all') list = list.filter((c) => c.riskBand === riskFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((c) => c.name.toLowerCase().includes(q) || c.industry.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      if (sortBy === 'revenue') return b.totalRevenue - a.totalRevenue;
      if (sortBy === 'raroc') return b.raroc - a.raroc;
      if (sortBy === 'nim') return b.nim - a.nim;
      if (sortBy === 'riskBand') return (riskOrder[a.riskBand] ?? 9) - (riskOrder[b.riskBand] ?? 9);
      return 0;
    });
    return list;
  }, [archetypeFilter, riskFilter, search, sortBy]);

  const archetypes: SeasonalArchetype[] = [
    'harvest-depositor', 'q4-capex-spender', 'trade-cycle-trader', 'festival-retailer', 'steady-state-operator',
  ];
  const riskBands = ['A', 'A-', 'BBB+', 'BBB', 'BBB-'];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Client Portfolio</h2>
        <p className="text-muted-foreground">All {CUSTOMERS.length} SME clients with archetype and risk classification</p>
      </div>

      <ContextBar question={PAGE_CONTEXT['/dashboard/relationship-manager/portfolio'].question} />

      {/* Filter Bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4">
            <div className="w-48">
              <Select value={archetypeFilter} onValueChange={setArchetypeFilter}>
                <SelectTrigger><SelectValue placeholder="Archetype" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Archetypes</SelectItem>
                  {archetypes.map((a) => (
                    <SelectItem key={a} value={a}>{ARCHETYPE_LABELS[a]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-40">
              <Select value={riskFilter} onValueChange={setRiskFilter}>
                <SelectTrigger><SelectValue placeholder="Risk Band" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Risk Bands</SelectItem>
                  {riskBands.map((r) => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-40">
              <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortKey)}>
                <SelectTrigger><SelectValue placeholder="Sort by" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="revenue">Revenue</SelectItem>
                  <SelectItem value="raroc">RAROC</SelectItem>
                  <SelectItem value="nim">NIM</SelectItem>
                  <SelectItem value="riskBand">Risk Band</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <Input
                placeholder="Search by name or industry..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results count */}
      <p className="text-sm text-muted-foreground">{filtered.length} client{filtered.length !== 1 ? 's' : ''} found</p>

      {/* Client Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[180px]">Client</TableHead>
                  <TableHead>Industry</TableHead>
                  <TableHead>Archetype</TableHead>
                  <TableHead>Risk Band</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">NIM</TableHead>
                  <TableHead className="text-right">RAROC</TableHead>
                  <TableHead className="text-center">Products</TableHead>
                  <TableHead>SMA</TableHead>
                  <TableHead>Data</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((c) => {
                  const dataMaturity = c.ecosystem?.consentStatus === 'granted' ? 'complete' :
                    c.ecosystem ? 'partial' : 'basic';
                  return (
                    <TableRow key={c.id} className="hover:bg-accent/50">
                      <TableCell>
                        <Link
                          href={`/dashboard/relationship-manager/client-360?client=${c.id}`}
                          className="font-medium text-primary hover:underline"
                        >
                          {c.name}
                        </Link>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{c.industry}</TableCell>
                      <TableCell>
                        <Badge variant={getArchetypeBadgeVariant(c.archetype)}>
                          {ARCHETYPE_LABELS[c.archetype]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getRiskBadgeVariant(c.riskBand)}>
                          {c.riskBand}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {formatCurrency(c.totalRevenue, true)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{formatPercent(c.nim)}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatPercent(c.raroc)}</TableCell>
                      <TableCell className="text-center">{c.products.length}</TableCell>
                      <TableCell>
                        <Badge variant={getSMABadgeVariant(c.smaStatus)}>
                          {SMA_LABELS[c.smaStatus]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center gap-1 text-xs ${
                          dataMaturity === 'complete' ? 'text-teal-600 dark:text-teal-400' :
                          dataMaturity === 'partial' ? 'text-amber-600 dark:text-amber-400' :
                          'text-muted-foreground'
                        }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${
                            dataMaturity === 'complete' ? 'bg-teal-500' :
                            dataMaturity === 'partial' ? 'bg-amber-500' :
                            'bg-slate-400'
                          }`} />
                          {dataMaturity === 'complete' ? 'AIS Active' :
                           dataMaturity === 'partial' ? 'AIS Lapsed' :
                           'No AIS'}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PortfolioPage() {
  return (
    <Suspense fallback={<div className="p-8 text-muted-foreground">Loading portfolio...</div>}>
      <PortfolioContent />
    </Suspense>
  );
}
