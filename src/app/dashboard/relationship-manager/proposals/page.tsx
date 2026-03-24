'use client';

import { Suspense, useState, useMemo } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { SectionHeader } from '@/components/layout/section-header';
import { ContextBar } from '@/components/layout/context-bar';
import { PAGE_CONTEXT } from '@/config/context-questions';
import { PROPOSALS } from '@/data/proposals';
import { CUSTOMERS } from '@/data/customers';
import { PRODUCTS } from '@/data/products';
import { formatCurrency } from '@/lib/formatters';
import type { ProposalStatus, ProposalType } from '@/types';
import { X, Calculator } from 'lucide-react';

const STATUS_BADGE: Record<ProposalStatus, { className: string; label: string }> = {
  draft: { className: 'bg-slate-500/15 text-slate-700 dark:text-slate-300', label: 'Draft' },
  submitted: { className: 'bg-blue-500/15 text-blue-700 dark:text-blue-400', label: 'Submitted' },
  approved: { className: 'bg-teal-500/15 text-teal-700 dark:text-teal-400', label: 'Approved' },
  rejected: { className: 'bg-red-500/15 text-red-700 dark:text-red-400', label: 'Rejected' },
  expired: { className: 'bg-amber-500/15 text-amber-700 dark:text-amber-400', label: 'Expired' },
};

const TYPE_LABELS: Record<ProposalType, string> = {
  repricing: 'Repricing',
  'cross-sell': 'Cross-Sell',
  'limit-enhancement': 'Limit Enhancement',
  'new-product': 'New Product',
};

function ProposalsContent() {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);

  // Form state for create
  const [formClient, setFormClient] = useState('');
  const [formProduct, setFormProduct] = useState('');
  const [formType, setFormType] = useState<string>('repricing');
  const [formTitle, setFormTitle] = useState('');
  const [formCurrentRate, setFormCurrentRate] = useState('');
  const [formProposedRate, setFormProposedRate] = useState('');

  // Derived: selected customer and their product holdings
  const selectedCustomer = useMemo(() => CUSTOMERS.find((c) => c.id === formClient), [formClient]);
  const clientProducts = useMemo(() => {
    if (!selectedCustomer) return [];
    return selectedCustomer.productHoldings.map((h) => {
      const product = PRODUCTS.find((p) => p.id === h.productId);
      return { id: h.productId, name: product?.name ?? h.productId, rate: h.rate };
    });
  }, [selectedCustomer]);

  // When client changes, reset product and rate
  const handleClientChange = (clientId: string) => {
    setFormClient(clientId);
    setFormProduct('');
    setFormCurrentRate('');
    setFormProposedRate('');
  };

  // When product changes, auto-fill current rate from holding
  const handleProductChange = (productId: string) => {
    setFormProduct(productId);
    const holding = selectedCustomer?.productHoldings.find((h) => h.productId === productId);
    if (holding) {
      setFormCurrentRate(holding.rate.toFixed(2));
      setFormProposedRate('');
    }
  };

  // Auto-calculate revenue & NII impact from rate change and client volume
  const autoCalc = useMemo(() => {
    const currentRate = parseFloat(formCurrentRate);
    const proposedRate = parseFloat(formProposedRate);
    if (!formClient || !formProduct || isNaN(currentRate) || isNaN(proposedRate)) {
      return null;
    }
    const holding = selectedCustomer?.productHoldings.find((h) => h.productId === formProduct);
    if (!holding) return null;

    const rateDelta = proposedRate - currentRate; // in percentage points
    const volumeCr = holding.volume; // in Crores
    const volumeM = volumeCr * 10; // rough ₹Cr → ₹M (1 Cr = 10M for rate calc base)
    const revenueImpact = Math.round(((rateDelta / 100) * volumeM) * 100) / 100;
    const niiImpact = Math.round(revenueImpact * 0.65 * 100) / 100; // ~65% of revenue flows to NII after CoF

    return { revenueImpact, niiImpact, rateDelta, volume: volumeCr };
  }, [formClient, formProduct, formCurrentRate, formProposedRate, selectedCustomer]);

  const filtered = useMemo(() => {
    let list = [...PROPOSALS];
    if (statusFilter !== 'all') list = list.filter((p) => p.status === statusFilter);
    return list;
  }, [statusFilter]);

  // Summary counts
  const statusCounts = useMemo(() => {
    const counts: Record<ProposalStatus, number> = { draft: 0, submitted: 0, approved: 0, rejected: 0, expired: 0 };
    PROPOSALS.forEach((p) => { counts[p.status]++; });
    return counts;
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Proposals</h2>
          <p className="text-muted-foreground">Repricing, cross-sell, and limit enhancement proposals</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>+ Create Proposal</Button>
      </div>

      <ContextBar question={PAGE_CONTEXT['/dashboard/relationship-manager/proposals'].question} />

      {/* Status Summary */}
      <div className="flex flex-wrap gap-3">
        {(Object.entries(statusCounts) as [ProposalStatus, number][])
          .filter(([, count]) => count > 0)
          .map(([status, count]) => (
            <Badge key={status} variant="outline" className={`${STATUS_BADGE[status].className} cursor-pointer`} onClick={() => setStatusFilter(statusFilter === status ? 'all' : status)}>
              {STATUS_BADGE[status].label}: {count}
            </Badge>
          ))}
        {statusFilter !== 'all' && (
          <button onClick={() => setStatusFilter('all')} className="text-xs text-primary hover:underline">
            Clear filter
          </button>
        )}
      </div>

      {/* Proposals Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[180px]">Client</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Current Rate</TableHead>
                  <TableHead className="text-right">Proposed Rate</TableHead>
                  <TableHead className="text-right">Revenue Impact</TableHead>
                  <TableHead className="text-right">NII Impact</TableHead>
                  <TableHead>Review Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <Link
                        href={`/dashboard/relationship-manager/client-360?client=${p.clientId}`}
                        className="font-medium text-primary hover:underline"
                      >
                        {p.clientName}
                      </Link>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{p.title}</p>
                    </TableCell>
                    <TableCell className="text-sm">{p.productId ?? '-'}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {TYPE_LABELS[p.type]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={STATUS_BADGE[p.status].className}>
                        {STATUS_BADGE[p.status].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {p.currentRate != null ? `${p.currentRate.toFixed(2)}%` : '-'}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {p.proposedRate != null ? `${p.proposedRate.toFixed(2)}%` : '-'}
                    </TableCell>
                    <TableCell className={`text-right tabular-nums ${p.estimatedRevenueImpact >= 0 ? 'text-teal-600 dark:text-teal-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {p.estimatedRevenueImpact >= 0 ? '+' : ''}{formatCurrency(p.estimatedRevenueImpact)}
                    </TableCell>
                    <TableCell className={`text-right tabular-nums ${p.estimatedNIIImpact >= 0 ? 'text-teal-600 dark:text-teal-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {p.estimatedNIIImpact >= 0 ? '+' : ''}{formatCurrency(p.estimatedNIIImpact)}
                    </TableCell>
                    <TableCell className="max-w-[200px]">
                      <p className="text-xs text-muted-foreground line-clamp-2">{p.reviewNotes ?? '-'}</p>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* New Proposal Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto rounded-xl border bg-background shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-lg font-semibold">New Proposal</h3>
              <button onClick={() => setModalOpen(false)} className="rounded-md p-1 hover:bg-accent transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="prop-client">Client</Label>
                  <Select value={formClient} onValueChange={handleClientChange}>
                    <SelectTrigger id="prop-client"><SelectValue placeholder="Select client" /></SelectTrigger>
                    <SelectContent>
                      {CUSTOMERS.map((c) => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="prop-product">Product</Label>
                  <Select value={formProduct} onValueChange={handleProductChange} disabled={!formClient}>
                    <SelectTrigger id="prop-product"><SelectValue placeholder={formClient ? 'Select product' : 'Select client first'} /></SelectTrigger>
                    <SelectContent>
                      {clientProducts.map((p) => (
                        <SelectItem key={p.id} value={p.id}>{p.name} ({p.rate.toFixed(2)}%)</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="prop-type">Proposal Type</Label>
                  <Select value={formType} onValueChange={setFormType}>
                    <SelectTrigger id="prop-type"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="repricing">Repricing</SelectItem>
                      <SelectItem value="cross-sell">Cross-Sell</SelectItem>
                      <SelectItem value="limit-enhancement">Limit Enhancement</SelectItem>
                      <SelectItem value="new-product">New Product</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="prop-title">Title</Label>
                  <Input id="prop-title" value={formTitle} onChange={(e) => setFormTitle(e.target.value)} placeholder="Proposal title..." />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="prop-current">Current Rate %</Label>
                  <Input id="prop-current" type="number" step="0.01" value={formCurrentRate} onChange={(e) => setFormCurrentRate(e.target.value)} placeholder="e.g. 9.50" />
                </div>
                <div>
                  <Label htmlFor="prop-proposed">Proposed Rate %</Label>
                  <Input id="prop-proposed" type="number" step="0.01" value={formProposedRate} onChange={(e) => setFormProposedRate(e.target.value)} placeholder="e.g. 9.25" />
                </div>
              </div>

              {/* Auto-calculated Impact */}
              <div className="rounded-lg border border-border/60 bg-muted/30 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <Calculator className="h-3.5 w-3.5" />
                  Estimated Impact {autoCalc ? '(auto-calculated)' : ''}
                </div>
                {autoCalc ? (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Revenue Impact</p>
                      <p className={`text-xl font-bold tabular-nums ${autoCalc.revenueImpact >= 0 ? 'text-teal-600 dark:text-teal-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {autoCalc.revenueImpact >= 0 ? '+' : ''}{formatCurrency(autoCalc.revenueImpact)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">NII Impact</p>
                      <p className={`text-xl font-bold tabular-nums ${autoCalc.niiImpact >= 0 ? 'text-teal-600 dark:text-teal-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {autoCalc.niiImpact >= 0 ? '+' : ''}{formatCurrency(autoCalc.niiImpact)}
                      </p>
                    </div>
                    <div className="col-span-2 text-[11px] text-muted-foreground">
                      Rate change: {autoCalc.rateDelta >= 0 ? '+' : ''}{autoCalc.rateDelta.toFixed(2)}% on volume of {formatCurrency(autoCalc.volume)}Cr. NII assumes ~65% flow-through after cost of funds.
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground italic">
                    Select a client, product, and enter both rates to see auto-calculated impact.
                  </p>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <Button onClick={() => setModalOpen(false)} className="flex-1">
                  Save as Draft
                </Button>
                <Button variant="outline" className="flex-1" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
              </div>
              <p className="text-[11px] text-muted-foreground italic text-center">
                This is a mock form for POC demonstration. Proposals are not persisted.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProposalsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-muted-foreground">Loading proposals...</div>}>
      <ProposalsContent />
    </Suspense>
  );
}
