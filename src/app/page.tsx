'use client';

import { useState, useMemo } from 'react';
import { DealForm } from '@/components/deal/deal-form';
import { MetricsPanel } from '@/components/deal/metrics-panel';
import { analyzeDeal, DealInput, DealMetrics } from '@/lib/analysis';
import { FileDown, RotateCcw, Building2 } from 'lucide-react';

const defaultInput: DealInput = {
  propertyName: '',
  address: '',
  propertyType: 'multifamily',
  yearBuilt: 0,
  squareFootage: 0,
  numberOfUnits: 0,
  askingPrice: 0,
  purchasePrice: 0,
  closingCosts: 0,
  loanAmount: 0,
  interestRate: 6.5,
  loanTermYears: 30,
  grossAnnualIncome: 0,
  vacancyRate: 5,
  otherIncome: 0,
  propertyTax: 0,
  insurance: 0,
  maintenance: 0,
  managementFee: 8,
  utilities: 0,
  miscellaneous: 0,
  capexReservePerUnit: 250,
};

export default function HomePage() {
  const [input, setInput] = useState<DealInput>(defaultInput);
  const [generating, setGenerating] = useState(false);

  const metrics = useMemo<DealMetrics>(() => analyzeDeal(input), [input]);
  const hasData = input.purchasePrice > 0 && input.grossAnnualIncome > 0;

  async function downloadPDF() {
    setGenerating(true);
    try {
      const res = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input, metrics }),
      });
      if (!res.ok) throw new Error('PDF generation failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `deal-analysis-${(input.propertyName || 'property').replace(/\s+/g, '-').toLowerCase()}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b px-4 py-3 sm:px-6" style={{ borderColor: 'var(--border)', background: 'var(--card)' }}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)' }}>
              <Building2 className="h-4 w-4 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">CRE Deal Analyzer</h1>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Underwrite commercial real estate deals in seconds</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {hasData && (
              <button onClick={downloadPDF} disabled={generating} className="btn btn-primary">
                <FileDown className="h-4 w-4" />
                {generating ? 'Generating...' : 'Download PDF'}
              </button>
            )}
            <button
              onClick={() => setInput(defaultInput)}
              className="btn"
              style={{ background: 'var(--bg)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Form */}
          <div className="flex flex-col gap-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Deal Inputs
            </h2>
            <DealForm input={input} onChange={setInput} />
          </div>

          {/* Right: Results */}
          <div className="flex flex-col gap-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Analysis
            </h2>
            {hasData ? (
              <MetricsPanel metrics={metrics} />
            ) : (
              <div className="card flex flex-col items-center justify-center py-16 text-center">
                <Building2 className="h-12 w-12 mb-4" style={{ color: 'var(--text-muted)' }} />
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Enter purchase price and gross income to see analysis
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
