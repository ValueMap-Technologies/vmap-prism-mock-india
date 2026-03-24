// ==========================================
// ValueMap Prism - Mock ML Model Outputs
// Churn, Forecasts, Anomalies, SHAP, NIM
// ==========================================

import type {
  ChurnPrediction,
  ForecastResult,
  AnomalyResult,
  SHAPDriver,
  ProductCode,
} from '@/types';
import { CUSTOMERS } from './customers';

// --------------- Churn Predictions (25 clients) ---------------

export const CHURN_PREDICTIONS: ChurnPrediction[] = CUSTOMERS.map((c) => {
  const prob = c.churnProbability;
  const riskLevel: ChurnPrediction['riskLevel'] =
    prob >= 0.25 ? 'high' : prob >= 0.15 ? 'medium' : 'low';

  // Generate top 3 drivers based on customer characteristics
  const drivers = generateChurnDrivers(c.id, prob, c.priceSensitivity, c.archetype);

  return {
    clientId: c.id,
    clientName: c.name,
    probability: prob,
    riskLevel,
    drivers,
  };
});

function generateChurnDrivers(
  _id: string,
  prob: number,
  sensitivity: string,
  _archetype: string,
): ChurnPrediction['drivers'] {
  const drivers: ChurnPrediction['drivers'] = [];

  if (sensitivity === 'highly-sensitive') {
    drivers.push({ factor: 'Price sensitivity to rate changes', contribution: 0.35 });
    drivers.push({ factor: 'Below-market deposit rates', contribution: 0.28 });
    drivers.push({ factor: 'Competitor rate advantage', contribution: 0.22 });
  } else if (prob >= 0.20) {
    drivers.push({ factor: 'Declining product utilisation', contribution: 0.32 });
    drivers.push({ factor: 'Reduced transaction frequency', contribution: 0.28 });
    drivers.push({ factor: 'Low wallet share (competitor dominance)', contribution: 0.24 });
  } else if (prob >= 0.12) {
    drivers.push({ factor: 'Seasonal revenue volatility', contribution: 0.30 });
    drivers.push({ factor: 'Single-product dependency', contribution: 0.25 });
    drivers.push({ factor: 'Relationship tenure < 5 years', contribution: 0.20 });
  } else {
    drivers.push({ factor: 'Industry cyclical risk', contribution: 0.22 });
    drivers.push({ factor: 'Minor utilisation variance', contribution: 0.18 });
    drivers.push({ factor: 'Competitor outreach activity', contribution: 0.15 });
  }

  return drivers;
}

// --------------- Revenue Forecasts (6-month ahead for entitled products) ---------------

interface RevenueForecast {
  productId: ProductCode;
  productName: string;
  forecasts: ForecastResult[];
}

function generateForecast(baseMonthlyRevenue: number, seed: number): ForecastResult[] {
  const months = ['Apr 2026', 'May 2026', 'Jun 2026', 'Jul 2026', 'Aug 2026', 'Sep 2026'];
  let s = seed;
  const rand = (): number => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  return months.map((month, i) => {
    const growth = 1 + 0.005 * i; // slight upward trend
    const noise = 1 + (rand() - 0.5) * 0.04;
    const forecast = Math.round(baseMonthlyRevenue * growth * noise * 100) / 100;
    const uncertainty = 0.08 + 0.02 * i; // widening confidence interval
    return {
      month,
      forecast,
      lowerBound: Math.round(forecast * (1 - uncertainty) * 100) / 100,
      upperBound: Math.round(forecast * (1 + uncertainty) * 100) / 100,
    };
  });
}

export const REVENUE_FORECASTS: RevenueForecast[] = [
  {
    productId: 'TL',
    productName: 'Term Loan',
    forecasts: generateForecast(185 / 12, 7001),
  },
  {
    productId: 'CC',
    productName: 'Cash Credit',
    forecasts: generateForecast(105 / 12, 7002),
  },
  {
    productId: 'OD',
    productName: 'Overdraft',
    forecasts: generateForecast(72 / 12, 7003),
  },
];

// --------------- Anomaly Detections (5) ---------------

export const ANOMALY_DETECTIONS: AnomalyResult[] = [
  {
    clientId: 's012',
    clientName: 'Trivedi Electronics',
    metric: 'CC Peak Utilisation',
    actual: 5.2,
    expected: 3.8,
    deviationPct: 36.8,
    month: 'Feb 2026',
  },
  {
    clientId: 's007',
    clientName: 'Rathi Steel Works',
    metric: 'TL Outstanding',
    actual: 42.0,
    expected: 50.0,
    deviationPct: -16.0,
    month: 'Dec 2025',
  },
  {
    clientId: 's011',
    clientName: 'Mohan Spice Exports',
    metric: 'LC Issuance Volume',
    actual: 18.5,
    expected: 11.2,
    deviationPct: 65.2,
    month: 'Oct 2025',
  },
  {
    clientId: 's018',
    clientName: 'Agarwal Food & Beverage',
    metric: 'Transaction Count',
    actual: 4820,
    expected: 1200,
    deviationPct: 301.7,
    month: 'Nov 2025',
  },
  {
    clientId: 's009',
    clientName: 'Sunrise Infrastructure',
    metric: 'Days Past Due',
    actual: 18,
    expected: 0,
    deviationPct: 100,
    month: 'Mar 2026',
  },
];

// --------------- SHAP Drivers (Top 10 clients by revenue) ---------------

interface ClientSHAPDrivers {
  clientId: string;
  clientName: string;
  totalProfit: number;
  drivers: SHAPDriver[];
}

const TOP_10_CLIENT_IDS = [...CUSTOMERS]
  .sort((a, b) => b.totalRevenue - a.totalRevenue)
  .slice(0, 10)
  .map((c) => c.id);

export const SHAP_DRIVERS: ClientSHAPDrivers[] = TOP_10_CLIENT_IDS.map((cid) => {
  const c = CUSTOMERS.find((x) => x.id === cid)!;

  // Generate realistic SHAP attributions
  const drivers: SHAPDriver[] = [
    { feature: 'Interest Rate Spread',   value: c.netIncome * 0.32,  direction: 'positive' as const, category: 'rate' as const },
    { feature: 'Loan Volume',            value: c.netIncome * 0.25,  direction: 'positive' as const, category: 'volume' as const },
    { feature: 'Fee Income',             value: c.netIncome * 0.18,  direction: 'positive' as const, category: 'fee' as const },
    { feature: 'Credit Risk Cost',       value: c.netIncome * -0.12, direction: 'negative' as const, category: 'risk' as const },
    { feature: 'Operating Cost',         value: c.netIncome * -0.08, direction: 'negative' as const, category: 'cost' as const },
    { feature: 'Deposit CoF',            value: c.netIncome * -0.05, direction: 'negative' as const, category: 'cost' as const },
  ].map((d) => ({ ...d, value: Math.round(d.value * 100) / 100 }));

  return {
    clientId: c.id,
    clientName: c.name,
    totalProfit: c.netIncome,
    drivers,
  };
});

// --------------- NIM Predictions (Quarterly, next 4 quarters) ---------------

interface NIMPrediction {
  quarter: string;
  predictedNIM: number;
  lowerBound: number;
  upperBound: number;
  keyDrivers: string[];
}

export const NIM_PREDICTIONS: NIMPrediction[] = [
  {
    quarter: 'Q1 FY27 (Apr-Jun 2026)',
    predictedNIM: 3.62,
    lowerBound: 3.48,
    upperBound: 3.76,
    keyDrivers: ['Repo rate cut pass-through', 'MCLR reset lag', 'Deposit repricing'],
  },
  {
    quarter: 'Q2 FY27 (Jul-Sep 2026)',
    predictedNIM: 3.55,
    lowerBound: 3.38,
    upperBound: 3.72,
    keyDrivers: ['Full MCLR transmission', 'TD maturity repricing at lower rates', 'Monsoon credit demand'],
  },
  {
    quarter: 'Q3 FY27 (Oct-Dec 2026)',
    predictedNIM: 3.58,
    lowerBound: 3.40,
    upperBound: 3.78,
    keyDrivers: ['Festival season credit uptick', 'Harvest deposit inflows', 'Trade finance fee recovery'],
  },
  {
    quarter: 'Q4 FY27 (Jan-Mar 2027)',
    predictedNIM: 3.52,
    lowerBound: 3.32,
    upperBound: 3.72,
    keyDrivers: ['Q4 capex lending demand', 'Potential rate cut impact', 'Year-end balance sheet management'],
  },
];
