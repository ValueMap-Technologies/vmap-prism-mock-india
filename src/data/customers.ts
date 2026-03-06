import { Customer } from '@/types';

export const CUSTOMERS: Customer[] = [
  // Corporate - Platinum
  { id: 'c001', name: 'Tata Steel Ltd', segment: 'corporate', industry: 'Manufacturing', tier: 'platinum', relationshipSince: 2005, products: ['wcl', 'term-loan', 'letter-of-credit', 'bank-guarantee', 'cash-management', 'forex', 'bonds'], totalRevenue: 185, totalCost: 112, netIncome: 73, raroc: 18.5 },
  { id: 'c002', name: 'Reliance Industries', segment: 'corporate', industry: 'Conglomerate', tier: 'platinum', relationshipSince: 2003, products: ['term-loan', 'wcl', 'letter-of-credit', 'export-finance', 'cash-management', 'forex', 'wealth-management'], totalRevenue: 245, totalCost: 148, netIncome: 97, raroc: 22.1 },
  { id: 'c003', name: 'Infosys Technologies', segment: 'corporate', industry: 'IT Services', tier: 'platinum', relationshipSince: 2008, products: ['casa', 'cash-management', 'payments', 'forex', 'mutual-funds', 'wealth-management'], totalRevenue: 128, totalCost: 65, netIncome: 63, raroc: 24.8 },
  { id: 'c004', name: 'Larsen & Toubro', segment: 'corporate', industry: 'Infrastructure', tier: 'platinum', relationshipSince: 2006, products: ['wcl', 'term-loan', 'bank-guarantee', 'letter-of-credit', 'cash-management', 'escrow'], totalRevenue: 198, totalCost: 125, netIncome: 73, raroc: 16.2 },
  { id: 'c005', name: 'Bharti Airtel', segment: 'corporate', industry: 'Telecom', tier: 'platinum', relationshipSince: 2010, products: ['term-loan', 'wcl', 'cash-management', 'payments', 'forex', 'bonds'], totalRevenue: 156, totalCost: 95, netIncome: 61, raroc: 17.8 },
  // Corporate - Gold
  { id: 'c006', name: 'Mahindra Group', segment: 'corporate', industry: 'Automotive', tier: 'gold', relationshipSince: 2012, products: ['wcl', 'term-loan', 'letter-of-credit', 'cash-management', 'forex'], totalRevenue: 95, totalCost: 62, netIncome: 33, raroc: 14.5 },
  { id: 'c007', name: 'Hindustan Unilever', segment: 'corporate', industry: 'FMCG', tier: 'gold', relationshipSince: 2011, products: ['casa', 'cash-management', 'payments', 'collections', 'forex'], totalRevenue: 78, totalCost: 38, netIncome: 40, raroc: 26.3 },
  { id: 'c008', name: 'Sun Pharma', segment: 'corporate', industry: 'Pharma', tier: 'gold', relationshipSince: 2013, products: ['wcl', 'term-loan', 'export-finance', 'forex', 'letter-of-credit'], totalRevenue: 88, totalCost: 55, netIncome: 33, raroc: 15.9 },
  { id: 'c009', name: 'Adani Ports', segment: 'corporate', industry: 'Infrastructure', tier: 'gold', relationshipSince: 2015, products: ['term-loan', 'wcl', 'bank-guarantee', 'escrow', 'cash-management'], totalRevenue: 110, totalCost: 78, netIncome: 32, raroc: 12.8 },
  { id: 'c010', name: 'HDFC Realty', segment: 'corporate', industry: 'Real Estate', tier: 'gold', relationshipSince: 2014, products: ['term-loan', 'overdraft', 'escrow', 'cash-management'], totalRevenue: 72, totalCost: 48, netIncome: 24, raroc: 11.5 },
  // Corporate - Silver
  { id: 'c011', name: 'Asian Paints', segment: 'corporate', industry: 'Manufacturing', tier: 'silver', relationshipSince: 2016, products: ['wcl', 'cash-management', 'payments', 'forex'], totalRevenue: 45, totalCost: 25, netIncome: 20, raroc: 18.2 },
  { id: 'c012', name: 'Godrej Industries', segment: 'corporate', industry: 'Conglomerate', tier: 'silver', relationshipSince: 2017, products: ['wcl', 'overdraft', 'cash-management', 'collections'], totalRevenue: 38, totalCost: 22, netIncome: 16, raroc: 15.1 },
  { id: 'c013', name: 'Cipla Ltd', segment: 'corporate', industry: 'Pharma', tier: 'silver', relationshipSince: 2018, products: ['wcl', 'export-finance', 'forex', 'letter-of-credit'], totalRevenue: 52, totalCost: 35, netIncome: 17, raroc: 13.4 },
  // SME - Gold
  { id: 's001', name: 'Precision Auto Parts', segment: 'sme', industry: 'Auto Components', tier: 'gold', relationshipSince: 2015, products: ['wcl', 'overdraft', 'letter-of-credit', 'cash-management'], totalRevenue: 28, totalCost: 16, netIncome: 12, raroc: 16.8 },
  { id: 's002', name: 'Green Agro Exports', segment: 'sme', industry: 'Agriculture', tier: 'gold', relationshipSince: 2016, products: ['wcl', 'export-finance', 'bills-discounting', 'forex'], totalRevenue: 22, totalCost: 13, netIncome: 9, raroc: 15.2 },
  { id: 's003', name: 'DigiTech Solutions', segment: 'sme', industry: 'IT Services', tier: 'gold', relationshipSince: 2018, products: ['wcl', 'overdraft', 'casa', 'payments', 'forex'], totalRevenue: 18, totalCost: 9, netIncome: 9, raroc: 19.5 },
  { id: 's004', name: 'Metro Textiles', segment: 'sme', industry: 'Textiles', tier: 'gold', relationshipSince: 2014, products: ['wcl', 'term-loan', 'letter-of-credit', 'bills-discounting', 'export-finance'], totalRevenue: 32, totalCost: 21, netIncome: 11, raroc: 13.8 },
  // SME - Silver
  { id: 's005', name: 'Sunrise Chemicals', segment: 'sme', industry: 'Chemicals', tier: 'silver', relationshipSince: 2019, products: ['wcl', 'overdraft', 'cash-management'], totalRevenue: 15, totalCost: 9, netIncome: 6, raroc: 14.1 },
  { id: 's006', name: 'Kumar Electronics', segment: 'sme', industry: 'Electronics', tier: 'silver', relationshipSince: 2020, products: ['wcl', 'overdraft', 'payments', 'collections'], totalRevenue: 12, totalCost: 7, netIncome: 5, raroc: 13.5 },
  { id: 's007', name: 'Bharat Steel Tubes', segment: 'sme', industry: 'Manufacturing', tier: 'silver', relationshipSince: 2017, products: ['term-loan', 'wcl', 'bank-guarantee', 'cash-management'], totalRevenue: 19, totalCost: 13, netIncome: 6, raroc: 11.2 },
  { id: 's008', name: 'Coastal Fisheries', segment: 'sme', industry: 'Agriculture', tier: 'silver', relationshipSince: 2019, products: ['wcl', 'export-finance', 'forex'], totalRevenue: 10, totalCost: 7, netIncome: 3, raroc: 9.8 },
  // SME - Standard
  { id: 's009', name: 'Patel Construction', segment: 'sme', industry: 'Construction', tier: 'standard', relationshipSince: 2021, products: ['wcl', 'overdraft', 'bank-guarantee'], totalRevenue: 8, totalCost: 5, netIncome: 3, raroc: 10.5 },
  { id: 's010', name: 'Quick Logistics', segment: 'sme', industry: 'Logistics', tier: 'standard', relationshipSince: 2022, products: ['wcl', 'overdraft', 'payments'], totalRevenue: 6, totalCost: 4, netIncome: 2, raroc: 8.9 },
  { id: 's011', name: 'Sharma Foods', segment: 'sme', industry: 'FMCG', tier: 'standard', relationshipSince: 2022, products: ['wcl', 'casa', 'payments'], totalRevenue: 5, totalCost: 3, netIncome: 2, raroc: 11.2 },
  { id: 's012', name: 'Ace Packaging', segment: 'sme', industry: 'Manufacturing', tier: 'standard', relationshipSince: 2023, products: ['wcl', 'overdraft'], totalRevenue: 4, totalCost: 3, netIncome: 1, raroc: 7.5 },
  // Retail - Gold
  { id: 'r001', name: 'Rajesh Mehta', segment: 'retail', industry: 'Individual - HNI', tier: 'gold', relationshipSince: 2010, products: ['mortgage', 'fixed-deposit', 'mutual-funds', 'wealth-management', 'insurance', 'locker'], totalRevenue: 8.5, totalCost: 3.2, netIncome: 5.3, raroc: 28.5 },
  { id: 'r002', name: 'Priya Sharma', segment: 'retail', industry: 'Individual - HNI', tier: 'gold', relationshipSince: 2012, products: ['mortgage', 'personal-loan', 'fixed-deposit', 'mutual-funds', 'wealth-management', 'insurance'], totalRevenue: 7.2, totalCost: 2.8, netIncome: 4.4, raroc: 25.2 },
  { id: 'r003', name: 'Amit Patel', segment: 'retail', industry: 'Individual - Professional', tier: 'gold', relationshipSince: 2014, products: ['mortgage', 'auto-loan', 'casa', 'mutual-funds', 'insurance'], totalRevenue: 5.8, totalCost: 2.5, netIncome: 3.3, raroc: 22.1 },
  { id: 'r004', name: 'Neha Gupta', segment: 'retail', industry: 'Individual - Professional', tier: 'gold', relationshipSince: 2015, products: ['mortgage', 'personal-loan', 'casa', 'fixed-deposit', 'wealth-management'], totalRevenue: 6.1, totalCost: 2.9, netIncome: 3.2, raroc: 20.8 },
  // Retail - Silver
  { id: 'r005', name: 'Suresh Kumar', segment: 'retail', industry: 'Individual - Salaried', tier: 'silver', relationshipSince: 2016, products: ['mortgage', 'casa', 'fixed-deposit', 'mutual-funds'], totalRevenue: 3.8, totalCost: 1.8, netIncome: 2.0, raroc: 18.5 },
  { id: 'r006', name: 'Anita Desai', segment: 'retail', industry: 'Individual - Salaried', tier: 'silver', relationshipSince: 2017, products: ['personal-loan', 'auto-loan', 'casa', 'recurring-deposit'], totalRevenue: 3.2, totalCost: 1.5, netIncome: 1.7, raroc: 16.8 },
  { id: 'r007', name: 'Vikram Singh', segment: 'retail', industry: 'Individual - Business', tier: 'silver', relationshipSince: 2018, products: ['mortgage', 'overdraft', 'casa', 'fixed-deposit', 'insurance'], totalRevenue: 4.1, totalCost: 2.2, netIncome: 1.9, raroc: 15.2 },
  { id: 'r008', name: 'Meena Reddy', segment: 'retail', industry: 'Individual - Professional', tier: 'silver', relationshipSince: 2019, products: ['auto-loan', 'casa', 'mutual-funds', 'insurance'], totalRevenue: 2.8, totalCost: 1.3, netIncome: 1.5, raroc: 19.2 },
  // Retail - Standard
  { id: 'r009', name: 'Ravi Verma', segment: 'retail', industry: 'Individual - Salaried', tier: 'standard', relationshipSince: 2020, products: ['personal-loan', 'casa', 'recurring-deposit'], totalRevenue: 1.8, totalCost: 0.9, netIncome: 0.9, raroc: 14.5 },
  { id: 'r010', name: 'Pooja Nair', segment: 'retail', industry: 'Individual - Salaried', tier: 'standard', relationshipSince: 2021, products: ['auto-loan', 'casa', 'savings-premium'], totalRevenue: 1.5, totalCost: 0.7, netIncome: 0.8, raroc: 16.2 },
  { id: 'r011', name: 'Deepak Joshi', segment: 'retail', industry: 'Individual - Salaried', tier: 'standard', relationshipSince: 2021, products: ['personal-loan', 'casa'], totalRevenue: 1.2, totalCost: 0.6, netIncome: 0.6, raroc: 13.8 },
  { id: 'r012', name: 'Sunita Rao', segment: 'retail', industry: 'Individual - Salaried', tier: 'standard', relationshipSince: 2022, products: ['casa', 'recurring-deposit', 'mutual-funds'], totalRevenue: 0.8, totalCost: 0.3, netIncome: 0.5, raroc: 18.5 },
  { id: 'r013', name: 'Kiran Malhotra', segment: 'retail', industry: 'Individual - Business', tier: 'standard', relationshipSince: 2022, products: ['mortgage', 'casa', 'fixed-deposit'], totalRevenue: 2.1, totalCost: 1.1, netIncome: 1.0, raroc: 12.5 },
  { id: 'r014', name: 'Arun Kapoor', segment: 'retail', industry: 'Individual - Salaried', tier: 'standard', relationshipSince: 2023, products: ['personal-loan', 'casa'], totalRevenue: 1.0, totalCost: 0.5, netIncome: 0.5, raroc: 15.0 },
  // Investment Banking
  { id: 'i001', name: 'Phoenix Capital Advisors', segment: 'investment', industry: 'Financial Services', tier: 'platinum', relationshipSince: 2012, products: ['bonds', 'wealth-management', 'forex', 'cash-management'], totalRevenue: 65, totalCost: 28, netIncome: 37, raroc: 32.5 },
  { id: 'i002', name: 'Meridian Investments', segment: 'investment', industry: 'Asset Management', tier: 'gold', relationshipSince: 2015, products: ['mutual-funds', 'bonds', 'wealth-management', 'forex'], totalRevenue: 42, totalCost: 18, netIncome: 24, raroc: 28.8 },
  { id: 'i003', name: 'Vanguard Trust', segment: 'investment', industry: 'Wealth Management', tier: 'gold', relationshipSince: 2016, products: ['wealth-management', 'bonds', 'mutual-funds', 'casa'], totalRevenue: 35, totalCost: 15, netIncome: 20, raroc: 26.5 },
  { id: 'i004', name: 'Lotus Fund Management', segment: 'investment', industry: 'Asset Management', tier: 'silver', relationshipSince: 2019, products: ['mutual-funds', 'bonds', 'forex'], totalRevenue: 18, totalCost: 8, netIncome: 10, raroc: 22.0 },
  { id: 'i005', name: 'Pinnacle Securities', segment: 'investment', industry: 'Brokerage', tier: 'silver', relationshipSince: 2020, products: ['bonds', 'forex', 'cash-management'], totalRevenue: 14, totalCost: 7, netIncome: 7, raroc: 19.5 },
];

export function getCustomersBySegment(segment: string): Customer[] {
  return CUSTOMERS.filter((c) => c.segment === segment);
}

export function getCustomer(id: string): Customer | undefined {
  return CUSTOMERS.find((c) => c.id === id);
}

export function getTopCustomersByProfitability(count: number): Customer[] {
  return [...CUSTOMERS].sort((a, b) => b.netIncome - a.netIncome).slice(0, count);
}
