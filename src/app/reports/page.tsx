'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Download, FileSpreadsheet } from 'lucide-react';
import { usePrint } from '@/hooks/use-print';
import { generateSegmentReport } from '@/lib/generate-segment-report';
import { toast } from 'sonner';

const REPORTS = [
  { id: 'rev-summary', name: 'Revenue Summary Report', description: 'Consolidated revenue across all segments and product groups', frequency: 'Monthly', category: 'Revenue' },
  { id: 'profitability', name: 'Profitability Analysis Report', description: 'Detailed profitability metrics including RAROC, ROA, ROE, NIM', frequency: 'Monthly', category: 'Profitability' },
  { id: 'segment-perf', name: 'Segment Performance Report', description: 'Segment-wise performance comparison and trends', frequency: 'Quarterly', category: 'Segment' },
  { id: 'product-perf', name: 'Product Performance Report', description: 'Individual product performance with pricing analysis', frequency: 'Monthly', category: 'Product' },
  { id: 'customer-prof', name: 'Customer Profitability Report', description: 'Customer-level profitability and relationship metrics', frequency: 'Monthly', category: 'Customer' },
  { id: 'portfolio-risk', name: 'Portfolio Risk Report', description: 'Risk-adjusted returns and concentration analysis', frequency: 'Quarterly', category: 'Risk' },
  { id: 'pricing-review', name: 'Pricing Review Report', description: 'Pricing deviation analysis vs benchmark and commitments', frequency: 'Quarterly', category: 'Pricing' },
  { id: 'exec-summary', name: 'Executive Summary', description: 'High-level enterprise dashboard summary for board reporting', frequency: 'Monthly', category: 'Executive' },
];

export default function ReportsPage() {
  const { handlePrint } = usePrint();

  const handleExport = (reportId: string, reportName: string, format: string) => {
    if (format === 'PDF' && reportId === 'segment-perf') {
      generateSegmentReport();
    } else if (format === 'PDF') {
      toast.info(`Printing current view — select "Save as PDF" in the print dialog`, { duration: 4000 });
      handlePrint();
    } else {
      toast.info(`${format} export for "${reportName}" will be available in Phase 2`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Reports</h2>
        <p className="text-muted-foreground">Generate and export reports across all dimensions</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {REPORTS.map((report) => (
          <Card key={report.id} className={report.id === 'segment-perf' ? 'border-teal-500/40 ring-1 ring-teal-500/20' : ''}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${report.id === 'segment-perf' ? 'bg-teal-500/10' : 'bg-primary/10'}`}>
                    <FileText className={`h-4 w-4 ${report.id === 'segment-perf' ? 'text-teal-600 dark:text-teal-400' : 'text-primary'}`} />
                  </div>
                  <div>
                    <CardTitle className="text-sm">{report.name}</CardTitle>
                    <div className="flex gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">{report.category}</Badge>
                      <Badge variant="secondary" className="text-xs">{report.frequency}</Badge>
                      {report.id === 'segment-perf' && (
                        <Badge variant="opportunity" className="text-xs">Sample PDF Report Available</Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">{report.description}</p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport(report.id, report.name, 'PDF')}
                >
                  <Download className="h-3.5 w-3.5 mr-1.5" />
                  PDF
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport(report.id, report.name, 'Excel')}
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 mr-1.5" />
                  Excel
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
