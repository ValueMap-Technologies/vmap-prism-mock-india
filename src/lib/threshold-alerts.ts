import { SEGMENTS, getTotalKPIs } from '@/data/segments';
import { PRODUCT_PERFORMANCE } from '@/data/product-performance';
import { ADVISORY_ALERTS } from '@/data/alerts';

export interface ThresholdAlert {
  metric: string;
  scope: string;
  actual: number;
  target: number;
  unit: '%' | '₹M';
  href: string;
}

/** Enterprise-wide thresholds */
const THRESHOLDS = {
  raroc: 15,
  nim: 3.5,
  roa: 1.0,
  roe: 12,
};

export function getThresholdAlerts(): ThresholdAlert[] {
  const alerts: ThresholdAlert[] = [];
  const kpis = getTotalKPIs();

  // Enterprise-level checks — link to segment cockpit
  if (kpis.raroc < THRESHOLDS.raroc) {
    alerts.push({ metric: 'RAROC', scope: 'Enterprise', actual: kpis.raroc, target: THRESHOLDS.raroc, unit: '%', href: '/dashboard/segment' });
  }
  if (kpis.nim < THRESHOLDS.nim) {
    alerts.push({ metric: 'NIM', scope: 'Enterprise', actual: kpis.nim, target: THRESHOLDS.nim, unit: '%', href: '/dashboard/segment' });
  }
  if (kpis.roa < THRESHOLDS.roa) {
    alerts.push({ metric: 'ROA', scope: 'Enterprise', actual: kpis.roa, target: THRESHOLDS.roa, unit: '%', href: '/dashboard/segment' });
  }
  if (kpis.roe < THRESHOLDS.roe) {
    alerts.push({ metric: 'ROE', scope: 'Enterprise', actual: kpis.roe, target: THRESHOLDS.roe, unit: '%', href: '/dashboard/segment' });
  }

  // Segment-level checks
  for (const seg of SEGMENTS) {
    if (seg.raroc < THRESHOLDS.raroc) {
      alerts.push({ metric: 'RAROC', scope: seg.name.replace(' Banking', ''), actual: seg.raroc, target: THRESHOLDS.raroc, unit: '%', href: `/dashboard/segment?segment=${seg.id}` });
    }
    if (seg.nim < THRESHOLDS.nim) {
      alerts.push({ metric: 'NIM', scope: seg.name.replace(' Banking', ''), actual: seg.nim, target: THRESHOLDS.nim, unit: '%', href: `/dashboard/segment?segment=${seg.id}` });
    }
  }

  // Product-level RAROC checks
  for (const prod of PRODUCT_PERFORMANCE) {
    if (prod.raroc < THRESHOLDS.raroc) {
      alerts.push({ metric: 'RAROC', scope: prod.productName, actual: prod.raroc, target: THRESHOLDS.raroc, unit: '%', href: `/dashboard/product-manager?product=${prod.productId}` });
    }
  }

  return alerts;
}

/** Count of advisory alerts from @/data/alerts.ts */
export function getAdvisoryAlertCount(): number {
  return ADVISORY_ALERTS.length;
}

/** Get combined alert count (threshold + advisory) */
export function getTotalAlertCount(): number {
  return getThresholdAlerts().length + getAdvisoryAlertCount();
}
