'use client';

import { useState } from 'react';
import { KPICard } from '@/components/charts/kpi-card';
import { PRODUCTS } from '@/data/products';
import { getProductPerformance } from '@/data/product-performance';
import { formatCurrency, formatPercent } from '@/lib/formatters';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ArrowRight } from 'lucide-react';

export default function SimulationPage() {
  const [selectedProduct, setSelectedProduct] = useState('wcl');
  const [rateChange, setRateChange] = useState(0);     // bps
  const [volumeChange, setVolumeChange] = useState(0);  // %
  const [cofChange, setCofChange] = useState(0);         // bps

  const perf = getProductPerformance(selectedProduct);
  const product = PRODUCTS.find((p) => p.id === selectedProduct);

  if (!perf || !product) return null;

  // Simulate changes
  const newRate = product.averageRate + rateChange / 100;
  const newVolume = perf.volume * (1 + volumeChange / 100);
  const newRevenue = (newRate / 100) * newVolume;
  const newCofRate = (perf.costOfFunds / perf.volume) + cofChange / 10000;
  const newCostOfFunds = newCofRate * newVolume;
  const newNetIncome = newRevenue - newCostOfFunds - perf.operatingCost - perf.riskCost;
  const newNim = newVolume > 0 ? ((newRevenue - newCostOfFunds) / newVolume) * 100 : 0;
  const newRaroc = newRevenue > 0 ? (newNetIncome / (newRevenue * 3.5)) * 100 : 0;

  const originalNim = perf.volume > 0 ? ((perf.revenue - perf.costOfFunds) / perf.volume) * 100 : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">What-If Simulation</h2>
        <p className="text-muted-foreground">Adjust parameters to simulate impact on profitability</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Simulation Parameters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            <div>
              <Label className="text-sm font-medium">Product</Label>
              <Select value={selectedProduct} onValueChange={(v) => { setSelectedProduct(v); setRateChange(0); setVolumeChange(0); setCofChange(0); }}>
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRODUCTS.filter((p) => p.category === 'interest').map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <Label className="text-sm font-medium">Interest Rate Change</Label>
                <span className="text-sm font-mono">{rateChange > 0 ? '+' : ''}{rateChange} bps</span>
              </div>
              <Slider
                value={[rateChange]}
                onValueChange={(v) => setRateChange(v[0])}
                min={-100}
                max={100}
                step={5}
              />
              <div className="flex justify-between mt-1 text-xs text-muted-foreground">
                <span>-100 bps</span><span>+100 bps</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <Label className="text-sm font-medium">Volume Change</Label>
                <span className="text-sm font-mono">{volumeChange > 0 ? '+' : ''}{volumeChange}%</span>
              </div>
              <Slider
                value={[volumeChange]}
                onValueChange={(v) => setVolumeChange(v[0])}
                min={-30}
                max={30}
                step={1}
              />
              <div className="flex justify-between mt-1 text-xs text-muted-foreground">
                <span>-30%</span><span>+30%</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <Label className="text-sm font-medium">Cost of Funds Change</Label>
                <span className="text-sm font-mono">{cofChange > 0 ? '+' : ''}{cofChange} bps</span>
              </div>
              <Slider
                value={[cofChange]}
                onValueChange={(v) => setCofChange(v[0])}
                min={-50}
                max={50}
                step={5}
              />
              <div className="flex justify-between mt-1 text-xs text-muted-foreground">
                <span>-50 bps</span><span>+50 bps</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Simulation Results — {product.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Revenue */}
              <ResultComparison
                label="Revenue"
                original={formatCurrency(perf.revenue, true)}
                simulated={formatCurrency(Math.round(newRevenue * 10) / 10, true)}
                delta={newRevenue - perf.revenue}
                isPercentage={false}
              />
              {/* NIM */}
              <ResultComparison
                label="NIM"
                original={formatPercent(originalNim)}
                simulated={formatPercent(Math.round(newNim * 100) / 100)}
                delta={newNim - originalNim}
                isPercentage={true}
              />
              {/* Net Income */}
              <ResultComparison
                label="Net Income"
                original={formatCurrency(perf.netIncome, true)}
                simulated={formatCurrency(Math.round(newNetIncome * 10) / 10, true)}
                delta={newNetIncome - perf.netIncome}
                isPercentage={false}
              />
              {/* RAROC */}
              <ResultComparison
                label="RAROC"
                original={formatPercent(perf.raroc)}
                simulated={formatPercent(Math.round(newRaroc * 100) / 100)}
                delta={newRaroc - perf.raroc}
                isPercentage={true}
              />
            </div>

            {/* Summary */}
            <div className="mt-8 p-4 rounded-lg bg-muted/50 border">
              <p className="text-sm font-medium mb-2">Impact Summary</p>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>Rate change of <strong>{rateChange > 0 ? '+' : ''}{rateChange} bps</strong> with volume change of <strong>{volumeChange > 0 ? '+' : ''}{volumeChange}%</strong></p>
                <p>Revenue impact: <strong className={newRevenue >= perf.revenue ? 'text-emerald-600' : 'text-red-500'}>
                  {formatCurrency(Math.round((newRevenue - perf.revenue) * 10) / 10, true)}
                </strong></p>
                <p>Net income impact: <strong className={newNetIncome >= perf.netIncome ? 'text-emerald-600' : 'text-red-500'}>
                  {formatCurrency(Math.round((newNetIncome - perf.netIncome) * 10) / 10, true)}
                </strong></p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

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
