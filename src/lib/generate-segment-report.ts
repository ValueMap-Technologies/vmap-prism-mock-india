// ==========================================
// Generate Segment Performance Report as HTML
// Opens in a new window styled for print-to-PDF
// ==========================================

import { SEGMENTS } from '@/data/segments';
import { CUSTOMERS } from '@/data/customers';
import { PRODUCT_PERFORMANCE } from '@/data/product-performance';
import { ARCHETYPE_LABELS } from '@/types';
import type { SeasonalArchetype } from '@/types';

function fmt(n: number, d = 1): string {
  return n.toFixed(d).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function generateSegmentReport() {
  const seg = SEGMENTS[0];
  const last12 = seg.monthlyData.slice(-12);
  const prev12 = seg.monthlyData.slice(-24, -12);

  const totalRevenue = last12.reduce((s, m) => s + m.revenue, 0);
  const prevRevenue = prev12.reduce((s, m) => s + m.revenue, 0);
  const revGrowth = ((totalRevenue - prevRevenue) / prevRevenue * 100);

  const totalNI = last12.reduce((s, m) => s + m.netIncome, 0);
  const avgNIM = last12.reduce((s, m) => s + m.nim, 0) / 12;
  const avgRAROC = last12.reduce((s, m) => s + m.raroc, 0) / 12;
  const avgROA = last12.reduce((s, m) => s + m.roa, 0) / 12;
  const avgROE = last12.reduce((s, m) => s + m.roe, 0) / 12;

  const totalCoF = last12.reduce((s, m) => s + m.costOfFunds, 0);
  const totalOpCost = last12.reduce((s, m) => s + m.operatingCost, 0);
  const totalRiskCost = last12.reduce((s, m) => s + m.riskCost, 0);

  const totalAUM = PRODUCT_PERFORMANCE.reduce((s, p) => s + p.volume, 0);

  // Archetype breakdown
  const archetypes = ['harvest-depositor', 'q4-capex-spender', 'trade-cycle-trader', 'festival-retailer', 'steady-state-operator'] as SeasonalArchetype[];
  const archRows = archetypes.map(arch => {
    const clients = CUSTOMERS.filter(c => c.archetype === arch);
    const rev = clients.reduce((s, c) => s + c.totalRevenue, 0);
    const ni = clients.reduce((s, c) => s + c.netIncome, 0);
    const avgRaroc = clients.length > 0 ? clients.reduce((s, c) => s + c.raroc, 0) / clients.length : 0;
    return { label: ARCHETYPE_LABELS[arch], count: clients.length, revenue: rev, netIncome: ni, raroc: avgRaroc };
  });

  // Top 10 clients
  const topClients = [...CUSTOMERS].sort((a, b) => b.totalRevenue - a.totalRevenue).slice(0, 10);

  // Product performance
  const products = [...PRODUCT_PERFORMANCE].sort((a, b) => b.revenue - a.revenue);

  // Risk distribution
  const smaClients = CUSTOMERS.filter(c => c.smaStatus !== 'regular');
  const highChurn = CUSTOMERS.filter(c => c.churnProbability > 0.3);

  // Monthly trend table (last 6 months)
  const last6 = seg.monthlyData.slice(-6);

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Segment Performance Report — SME Banking</title>
<style>
  @page { size: A4 portrait; margin: 18mm 15mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; font-size: 10pt; color: #1a1a2e; line-height: 1.5; background: #fff; padding: 24px 32px; max-width: 960px; margin: 0 auto; }
  .header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 3px solid #0f2744; padding-bottom: 12px; margin-bottom: 20px; }
  .header h1 { font-size: 18pt; color: #0f2744; font-weight: 700; }
  .header .subtitle { font-size: 9pt; color: #666; margin-top: 2px; }
  .header .meta { text-align: right; }
  .header .confidential { font-size: 8pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #b44554; }
  .header .date { font-size: 8pt; color: #666; }

  h2 { font-size: 12pt; color: #0f2744; margin: 18px 0 8px; padding-bottom: 4px; border-bottom: 1px solid #e5e7eb; }
  h3 { font-size: 10pt; color: #1e3a5f; margin: 12px 0 6px; }

  .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 10px 0 16px; }
  .kpi-card { border: 1px solid #e5e7eb; border-radius: 6px; padding: 10px 12px; background: #f8fafc; }
  .kpi-card .label { font-size: 8pt; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }
  .kpi-card .value { font-size: 16pt; font-weight: 700; color: #0f2744; margin-top: 2px; }
  .kpi-card .delta { font-size: 8pt; margin-top: 2px; }
  .kpi-card .delta.positive { color: #059669; }
  .kpi-card .delta.negative { color: #dc2626; }

  table { width: 100%; border-collapse: collapse; font-size: 9pt; margin: 8px 0; }
  th { background: #f1f5f9; font-weight: 600; text-align: left; padding: 6px 8px; border-bottom: 2px solid #cbd5e1; font-size: 8pt; text-transform: uppercase; letter-spacing: 0.03em; color: #475569; }
  td { padding: 5px 8px; border-bottom: 1px solid #e5e7eb; }
  .text-right { text-align: right; }
  .tabular { font-variant-numeric: tabular-nums; }
  tr:nth-child(even) { background: #fafbfc; }

  .risk-red { color: #dc2626; font-weight: 600; }
  .risk-amber { color: #d97706; font-weight: 600; }
  .good { color: #059669; font-weight: 600; }

  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .section { page-break-inside: avoid; }

  .waterfall { display: flex; align-items: flex-end; gap: 2px; height: 80px; margin: 10px 0; }
  .waterfall .bar { display: flex; flex-direction: column; align-items: center; flex: 1; }
  .waterfall .bar-fill { width: 100%; border-radius: 3px 3px 0 0; }
  .waterfall .bar-label { font-size: 7pt; color: #6b7280; margin-top: 3px; text-align: center; }
  .waterfall .bar-value { font-size: 7pt; font-weight: 600; margin-bottom: 2px; }

  .insight-box { background: #f0fdfa; border: 1px solid #99f6e4; border-radius: 6px; padding: 10px 14px; margin: 10px 0; font-size: 9pt; color: #134e4a; }
  .insight-box strong { color: #0f766e; }

  .footer { margin-top: 24px; padding-top: 10px; border-top: 1px solid #e5e7eb; font-size: 7pt; color: #9ca3af; display: flex; justify-content: space-between; }

  @media print {
    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  }
</style>
</head>
<body>

<div class="header">
  <div>
    <h1>Segment Performance Report</h1>
    <div class="subtitle">SME Banking — ValueMap Prism Intelligence Platform</div>
    <div class="subtitle">Reporting Period: FY25-26 (Apr 2025 — Mar 2026) | 12-Month Rolling</div>
  </div>
  <div class="meta">
    <div class="confidential">Confidential — Internal Use</div>
    <div class="date">Generated: ${dateStr}</div>
  </div>
</div>

<h2>1. Key Performance Indicators</h2>
<div class="kpi-grid">
  <div class="kpi-card">
    <div class="label">Total Revenue</div>
    <div class="value">₹${fmt(totalRevenue)}M</div>
    <div class="delta ${revGrowth >= 0 ? 'positive' : 'negative'}">${revGrowth >= 0 ? '+' : ''}${fmt(revGrowth)}% YoY</div>
  </div>
  <div class="kpi-card">
    <div class="label">Net Income</div>
    <div class="value">₹${fmt(totalNI)}M</div>
  </div>
  <div class="kpi-card">
    <div class="label">NIM</div>
    <div class="value">${fmt(avgNIM, 2)}%</div>
    <div class="delta ${avgNIM >= 3.5 ? 'positive' : 'negative'}">${avgNIM >= 3.5 ? 'Above' : 'Below'} 3.50% target</div>
  </div>
  <div class="kpi-card">
    <div class="label">RAROC</div>
    <div class="value">${fmt(avgRAROC, 2)}%</div>
    <div class="delta ${avgRAROC >= 15 ? 'positive' : 'negative'}">${avgRAROC >= 15 ? 'Above' : 'Below'} 15% hurdle</div>
  </div>
</div>
<div class="kpi-grid">
  <div class="kpi-card">
    <div class="label">Total AUM</div>
    <div class="value">₹${fmt(totalAUM, 0)}Cr</div>
  </div>
  <div class="kpi-card">
    <div class="label">Active Clients</div>
    <div class="value">${seg.customerCount}</div>
  </div>
  <div class="kpi-card">
    <div class="label">ROA</div>
    <div class="value">${fmt(avgROA, 2)}%</div>
  </div>
  <div class="kpi-card">
    <div class="label">ROE</div>
    <div class="value">${fmt(avgROE, 2)}%</div>
  </div>
</div>

<h2>2. P&L Waterfall Summary (12-Month Rolling)</h2>
<table>
  <thead><tr><th>Component</th><th class="text-right">Amount (₹M)</th><th class="text-right">% of Revenue</th></tr></thead>
  <tbody>
    <tr><td>Gross Revenue</td><td class="text-right tabular">₹${fmt(totalRevenue)}</td><td class="text-right">100.0%</td></tr>
    <tr><td>Less: Cost of Funds</td><td class="text-right tabular risk-red">(₹${fmt(totalCoF)})</td><td class="text-right">${fmt(totalCoF / totalRevenue * 100)}%</td></tr>
    <tr><td>Less: Operating Cost</td><td class="text-right tabular risk-amber">(₹${fmt(totalOpCost)})</td><td class="text-right">${fmt(totalOpCost / totalRevenue * 100)}%</td></tr>
    <tr><td>Less: Risk / Provision Cost</td><td class="text-right tabular risk-amber">(₹${fmt(totalRiskCost)})</td><td class="text-right">${fmt(totalRiskCost / totalRevenue * 100)}%</td></tr>
    <tr style="font-weight:700; border-top: 2px solid #0f2744"><td>Net Income</td><td class="text-right tabular good">₹${fmt(totalNI)}</td><td class="text-right">${fmt(totalNI / totalRevenue * 100)}%</td></tr>
  </tbody>
</table>

<h2>3. Archetype Performance Breakdown</h2>
<div class="insight-box">
  <strong>Key Insight:</strong> ${archRows.sort((a, b) => b.revenue - a.revenue)[0].label} archetype is the largest revenue contributor at ₹${fmt(archRows.sort((a, b) => b.revenue - a.revenue)[0].revenue)}M. ${archRows.sort((a, b) => b.raroc - a.raroc)[0].label} delivers the highest risk-adjusted returns at ${fmt(archRows.sort((a, b) => b.raroc - a.raroc)[0].raroc, 2)}% RAROC.
</div>
<table>
  <thead><tr><th>Archetype</th><th class="text-right">Clients</th><th class="text-right">Revenue (₹M)</th><th class="text-right">Net Income (₹M)</th><th class="text-right">Avg RAROC</th></tr></thead>
  <tbody>
    ${archRows.map(r => `<tr>
      <td>${r.label}</td>
      <td class="text-right">${r.count}</td>
      <td class="text-right tabular">₹${fmt(r.revenue)}</td>
      <td class="text-right tabular">₹${fmt(r.netIncome)}</td>
      <td class="text-right tabular ${r.raroc >= 15 ? 'good' : r.raroc >= 10 ? 'risk-amber' : 'risk-red'}">${fmt(r.raroc, 2)}%</td>
    </tr>`).join('')}
  </tbody>
</table>

<h2>4. Top 10 Clients by Revenue</h2>
<table>
  <thead><tr><th>Client</th><th>Industry</th><th>Tier</th><th>Risk Band</th><th class="text-right">Revenue (₹M)</th><th class="text-right">Net Income (₹M)</th><th class="text-right">NIM</th><th class="text-right">RAROC</th></tr></thead>
  <tbody>
    ${topClients.map(c => `<tr>
      <td>${c.name}</td>
      <td>${c.industry}</td>
      <td style="text-transform:capitalize">${c.tier}</td>
      <td>${c.riskBand}</td>
      <td class="text-right tabular">₹${fmt(c.totalRevenue)}</td>
      <td class="text-right tabular">₹${fmt(c.netIncome)}</td>
      <td class="text-right tabular ${c.nim >= 3.5 ? 'good' : c.nim >= 2.5 ? 'risk-amber' : 'risk-red'}">${fmt(c.nim, 2)}%</td>
      <td class="text-right tabular ${c.raroc >= 15 ? 'good' : c.raroc >= 10 ? 'risk-amber' : 'risk-red'}">${fmt(c.raroc, 2)}%</td>
    </tr>`).join('')}
  </tbody>
</table>

<h2>5. Product Performance</h2>
<table>
  <thead><tr><th>Product</th><th>Group</th><th class="text-right">Revenue (₹M)</th><th class="text-right">Net Income (₹M)</th><th class="text-right">Volume (₹Cr)</th><th class="text-right">NIM</th><th class="text-right">RAROC</th><th class="text-right">Clients</th></tr></thead>
  <tbody>
    ${products.map(p => `<tr>
      <td>${p.productName}</td>
      <td style="text-transform:capitalize">${p.group.replace(/-/g, ' ')}</td>
      <td class="text-right tabular">₹${fmt(p.revenue)}</td>
      <td class="text-right tabular">₹${fmt(p.netIncome)}</td>
      <td class="text-right tabular">₹${fmt(p.volume, 0)}</td>
      <td class="text-right tabular ${p.nim >= 3.5 ? 'good' : p.nim >= 2.5 ? 'risk-amber' : 'risk-red'}">${fmt(p.nim, 2)}%</td>
      <td class="text-right tabular ${p.raroc >= 15 ? 'good' : p.raroc >= 10 ? 'risk-amber' : 'risk-red'}">${fmt(p.raroc, 2)}%</td>
      <td class="text-right">${p.customerCount}</td>
    </tr>`).join('')}
  </tbody>
</table>

<h2>6. Monthly Trend (Last 6 Months)</h2>
<table>
  <thead><tr><th>Month</th><th class="text-right">Revenue</th><th class="text-right">CoF</th><th class="text-right">Op Cost</th><th class="text-right">Risk Cost</th><th class="text-right">Net Income</th><th class="text-right">NIM</th><th class="text-right">RAROC</th></tr></thead>
  <tbody>
    ${last6.map(m => `<tr>
      <td>${m.month}</td>
      <td class="text-right tabular">₹${fmt(m.revenue)}</td>
      <td class="text-right tabular">₹${fmt(m.costOfFunds)}</td>
      <td class="text-right tabular">₹${fmt(m.operatingCost)}</td>
      <td class="text-right tabular">₹${fmt(m.riskCost)}</td>
      <td class="text-right tabular">${m.netIncome >= 0 ? '' : '-'}₹${fmt(Math.abs(m.netIncome))}</td>
      <td class="text-right tabular">${fmt(m.nim, 2)}%</td>
      <td class="text-right tabular">${fmt(m.raroc, 2)}%</td>
    </tr>`).join('')}
  </tbody>
</table>

<h2>7. Risk & Watch Items</h2>
<div class="two-col">
  <div>
    <h3>SMA Flagged Accounts (${smaClients.length})</h3>
    <table>
      <thead><tr><th>Client</th><th>SMA Status</th><th class="text-right">Revenue</th></tr></thead>
      <tbody>
        ${smaClients.length > 0 ? smaClients.map(c => `<tr>
          <td>${c.name}</td>
          <td class="risk-red">${c.smaStatus.toUpperCase()}</td>
          <td class="text-right tabular">₹${fmt(c.totalRevenue)}</td>
        </tr>`).join('') : '<tr><td colspan="3" style="color:#6b7280;font-style:italic">No SMA-flagged accounts</td></tr>'}
      </tbody>
    </table>
  </div>
  <div>
    <h3>High Churn Risk (${highChurn.length} clients, &gt;30% probability)</h3>
    <table>
      <thead><tr><th>Client</th><th class="text-right">Churn Prob.</th><th class="text-right">Revenue at Risk</th></tr></thead>
      <tbody>
        ${highChurn.slice(0, 8).map(c => `<tr>
          <td>${c.name}</td>
          <td class="text-right tabular risk-amber">${(c.churnProbability * 100).toFixed(0)}%</td>
          <td class="text-right tabular">₹${fmt(c.totalRevenue)}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>
</div>

<div class="footer">
  <div>ValueMap Prism — Banking Intelligence Platform | SME Segment Performance Report</div>
  <div>Generated: ${dateStr} | Page 1 of 1</div>
</div>

<script>window.onload = function() { window.print(); }</script>
</body>
</html>`;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}
