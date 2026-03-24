'use client';

import { useState } from 'react';
import { SectionHeader } from '@/components/layout/section-header';
import { PROPOSALS } from '@/data/proposals';
import { CUSTOMERS } from '@/data/customers';
import { PRODUCTS } from '@/data/products';
import { formatCurrency, formatPercent } from '@/lib/formatters';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ContextBar } from '@/components/layout/context-bar';
import { PAGE_CONTEXT } from '@/config/context-questions';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, X, Calculator } from 'lucide-react';
import type { ProposalStatus, ProposalType } from '@/types';

const STATUS_BADGE_VARIANT: Record<ProposalStatus, 'default' | 'outline' | 'destructive' | 'secondary'> = {
  draft: 'outline',
  submitted: 'secondary',
  approved: 'default',
  rejected: 'destructive',
  expired: 'outline',
};

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: 'all', label: 'All Statuses' },
  { value: 'draft', label: 'Draft' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const TYPE_LABELS: Record<ProposalType, string> = {
  'repricing': 'Repricing',
  'cross-sell': 'Cross-Sell',
  'limit-enhancement': 'Limit Enhancement',
  'new-product': 'New Product',
};

export default function ProposalsPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);

  // Form state (demo only)
  const [formClient, setFormClient] = useState('');
  const [formProduct, setFormProduct] = useState('');
  const [formType, setFormType] = useState<ProposalType>('repricing');
  const [formTitle, setFormTitle] = useState('');
  const [formCurrentRate, setFormCurrentRate] = useState('');
  const [formProposedRate, setFormProposedRate] = useState('');

  // Derived: selected customer and their product holdings
  const selectedCustomer = CUSTOMERS.find((c) => c.id === formClient);
  const clientProducts = selectedCustomer
    ? selectedCustomer.productHoldings.map((h) => {
        const product = PRODUCTS.find((p) => p.id === h.productId);
        return { id: h.productId, name: product?.name ?? h.productId, rate: h.rate };
      })
    : [];

  const handleClientChange = (clientId: string) => {
    setFormClient(clientId);
    setFormProduct('');
    setFormCurrentRate('');
    setFormProposedRate('');
  };

  const handleProductChange = (productId: string) => {
    setFormProduct(productId);
    const holding = selectedCustomer?.productHoldings.find((h) => h.productId === productId);
    if (holding) {
      setFormCurrentRate(holding.rate.toFixed(2));
      setFormProposedRate('');
    }
  };

  // Auto-calculate revenue & NII impact
  const autoCalc = (() => {
    const currentRate = parseFloat(formCurrentRate);
    const proposedRate = parseFloat(formProposedRate);
    if (!formClient || !formProduct || isNaN(currentRate) || isNaN(proposedRate)) return null;
    const holding = selectedCustomer?.productHoldings.find((h) => h.productId === formProduct);
    if (!holding) return null;
    const rateDelta = proposedRate - currentRate;
    const volumeM = holding.volume * 10;
    const revenueImpact = Math.round(((rateDelta / 100) * volumeM) * 100) / 100;
    const niiImpact = Math.round(revenueImpact * 0.65 * 100) / 100;
    return { revenueImpact, niiImpact, rateDelta, volume: holding.volume };
  })();

  const filteredProposals = statusFilter === 'all'
    ? PROPOSALS
    : PROPOSALS.filter((p) => p.status === statusFilter);

  const statusCounts = {
    draft: PROPOSALS.filter((p) => p.status === 'draft').length,
    submitted: PROPOSALS.filter((p) => p.status === 'submitted').length,
    approved: PROPOSALS.filter((p) => p.status === 'approved').length,
    rejected: PROPOSALS.filter((p) => p.status === 'rejected').length,
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Proposals</h2>
          <p className="text-muted-foreground">Repricing, cross-sell, and limit enhancement proposals</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4 mr-2" />Create Proposal</Button>
      </div>

      <ContextBar question={PAGE_CONTEXT['/dashboard/product-manager/proposals'].question} />

      {/* Status Summary */}
      <section className="space-y-4">
        <SectionHeader title="Status Overview" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-l-4 border-l-slate-400">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Draft</p>
              <p className="text-2xl font-bold">{statusCounts.draft}</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-blue-400">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Submitted</p>
              <p className="text-2xl font-bold">{statusCounts.submitted}</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-teal-400">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Approved</p>
              <p className="text-2xl font-bold">{statusCounts.approved}</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-rose-400">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Rejected</p>
              <p className="text-2xl font-bold">{statusCounts.rejected}</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Proposals Table */}
      <section className="space-y-4">
        <SectionHeader title="All Proposals" />
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Proposals ({filteredProposals.length})</CardTitle>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Current Rate</TableHead>
                    <TableHead className="text-right">Proposed Rate</TableHead>
                    <TableHead className="text-right">Revenue Impact</TableHead>
                    <TableHead className="text-right">NII Impact</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProposals.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.clientName}</TableCell>
                      <TableCell><Badge variant="outline">{p.productId || '-'}</Badge></TableCell>
                      <TableCell className="text-sm">{TYPE_LABELS[p.type]}</TableCell>
                      <TableCell>
                        <Badge variant={STATUS_BADGE_VARIANT[p.status]}>{p.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {p.currentRate ? formatPercent(p.currentRate) : '-'}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {p.proposedRate ? formatPercent(p.proposedRate) : '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={`tabular-nums font-medium ${p.estimatedRevenueImpact >= 0 ? 'text-teal-700 dark:text-teal-400' : 'text-rose-700 dark:text-rose-400'}`}>
                          {p.estimatedRevenueImpact >= 0 ? '+' : ''}{formatCurrency(p.estimatedRevenueImpact)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={`tabular-nums font-medium ${p.estimatedNIIImpact >= 0 ? 'text-teal-700 dark:text-teal-400' : 'text-rose-700 dark:text-rose-400'}`}>
                          {p.estimatedNIIImpact >= 0 ? '+' : ''}{formatCurrency(p.estimatedNIIImpact)}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* New Proposal Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto rounded-xl border bg-background shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h3 className="text-lg font-semibold">New Proposal</h3>
                <p className="text-sm text-muted-foreground">Create a pricing or cross-sell proposal for review</p>
              </div>
              <button onClick={() => setModalOpen(false)} className="rounded-md p-1 hover:bg-accent transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Client</Label>
                  <Select value={formClient} onValueChange={handleClientChange}>
                    <SelectTrigger className="mt-1"><SelectValue placeholder="Select client" /></SelectTrigger>
                    <SelectContent>
                      {CUSTOMERS.map((c) => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Product</Label>
                  <Select value={formProduct} onValueChange={handleProductChange} disabled={!formClient}>
                    <SelectTrigger className="mt-1"><SelectValue placeholder={formClient ? 'Select product' : 'Select client first'} /></SelectTrigger>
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
                  <Label>Proposal Type</Label>
                  <Select value={formType} onValueChange={(v) => setFormType(v as ProposalType)}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(TYPE_LABELS).map(([k, v]) => (
                        <SelectItem key={k} value={k}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Title</Label>
                  <Input className="mt-1" value={formTitle} onChange={(e) => setFormTitle(e.target.value)} placeholder="Brief proposal title..." />
                </div>
              </div>
              {formType === 'repricing' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Current Rate (%)</Label>
                    <Input className="mt-1" type="number" step="0.01" value={formCurrentRate} onChange={(e) => setFormCurrentRate(e.target.value)} />
                  </div>
                  <div>
                    <Label>Proposed Rate (%)</Label>
                    <Input className="mt-1" type="number" step="0.01" value={formProposedRate} onChange={(e) => setFormProposedRate(e.target.value)} />
                  </div>
                </div>
              )}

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
                    Enter current and proposed rates to see auto-calculated impact.
                  </p>
                )}
              </div>

              <Button className="w-full" onClick={() => setModalOpen(false)}>Submit Proposal (Demo)</Button>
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
