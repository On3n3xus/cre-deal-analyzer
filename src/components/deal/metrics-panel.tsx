'use client';

import { DealMetrics, formatCurrency, formatPercent, formatMultiplier } from '@/lib/analysis';
import { cn } from '@/lib/utils';

export interface MetricsPanelProps {
  metrics: DealMetrics;
}

function MetricCard({ label, value, sub, verdict }: {
  label: string;
  value: string;
  sub?: string;
  verdict?: 'good' | 'warn' | 'bad';
}) {
  const colorStyle = verdict === 'good' ? { color: 'var(--green)' } : verdict === 'bad' ? { color: 'var(--red)' } : verdict === 'warn' ? { color: 'var(--yellow)' } : {};
  return (
    <div className="card flex flex-col">
      <p className="metric-label">{label}</p>
      <p className="metric-value" style={colorStyle}>{value}</p>
      {sub && <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{sub}</p>}
    </div>
  );
}

export function MetricsPanel({ metrics }: MetricsPanelProps) {
  const verdictBadge = metrics.verdict === 'strong'
    ? { text: 'Strong Deal', cls: 'badge-green' }
    : metrics.verdict === 'moderate'
    ? { text: 'Moderate — Review', cls: 'badge-yellow' }
    : { text: 'Weak — Caution', cls: 'badge-red' };

  const capVerdict = metrics.capRate >= 7 ? 'good' as const : metrics.capRate >= 5 ? 'warn' as const : 'bad' as const;
  const dscrVerdict = metrics.dscr >= 1.5 ? 'good' as const : metrics.dscr >= 1.25 ? 'warn' as const : 'bad' as const;
  const cocVerdict = metrics.cashOnCash >= 10 ? 'good' as const : metrics.cashOnCash >= 5 ? 'warn' as const : 'bad' as const;

  return (
    <div className="flex flex-col gap-4">
      {/* Verdict */}
      <div className="card flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Verdict</p>
          <p className="text-xl font-bold mt-1">{verdictBadge.text}</p>
        </div>
        <span className={cn('badge', verdictBadge.cls)}>{metrics.verdict.toUpperCase()}</span>
      </div>

      {/* Reasons */}
      {metrics.verdictReasons.length > 0 && (
        <div className="card">
          <div className="flex flex-col gap-1">
            {metrics.verdictReasons.map((r, i) => (
              <p key={i} className="text-xs" style={{ color: 'var(--text-muted)' }}>• {r}</p>
            ))}
          </div>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard label="Cap Rate" value={formatPercent(metrics.capRate)} verdict={capVerdict} />
        <MetricCard label="Cash on Cash" value={formatPercent(metrics.cashOnCash)} verdict={cocVerdict} />
        <MetricCard label="DSCR" value={formatMultiplier(metrics.dscr)} verdict={dscrVerdict} />
        <MetricCard label="NOI" value={formatCurrency(metrics.noi)} />
      </div>

      {/* Income Breakdown */}
      <div className="card">
        <h3 className="text-sm font-semibold text-white mb-3">Income & Expense Breakdown</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Row label="Gross Income" value={formatCurrency(metrics.effectiveGrossIncome + (metrics.effectiveGrossIncome * 0.05 / (1 - 0.05)))} />
            <Row label="Vacancy Loss" value={`(${formatCurrency(metrics.effectiveGrossIncome * 0.05 / (1 - 0.05) - metrics.effectiveGrossIncome + metrics.effectiveGrossIncome)})`} negative />
            <Row label="Effective Gross" value={formatCurrency(metrics.effectiveGrossIncome)} bold />
          </div>
          <div>
            <Row label="Total Expenses" value={formatCurrency(metrics.totalExpenses)} />
            <Row label="Expense Ratio" value={formatPercent(metrics.expenseRatio)} />
            <Row label="NOI" value={formatCurrency(metrics.noi)} bold />
          </div>
        </div>
      </div>

      {/* Financing */}
      <div className="card">
        <h3 className="text-sm font-semibold text-white mb-3">Financing</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MetricCard label="Monthly Payment" value={formatCurrency(metrics.monthlyPayment)} />
          <MetricCard label="Annual Debt" value={formatCurrency(metrics.annualDebtService)} />
          <MetricCard label="LTV" value={formatPercent(metrics.ltv * 100)} />
          <MetricCard label="Cash Invested" value={formatCurrency(metrics.totalCashInvested)} />
        </div>
      </div>

      {/* Per-Unit / Per-SF */}
      <div className="card">
        <h3 className="text-sm font-semibold text-white mb-3">Per-Unit Metrics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MetricCard label="Price / Unit" value={formatCurrency(metrics.pricePerUnit)} />
          <MetricCard label="NOI / Unit" value={formatCurrency(metrics.noiPerUnit)} />
          <MetricCard label="Price / SF" value={formatCurrency(metrics.pricePerSF)} />
          <MetricCard label="NOI / SF" value={formatCurrency(metrics.noiPerSF)} />
        </div>
      </div>

      {/* Cash Flow */}
      <div className="card">
        <h3 className="text-sm font-semibold text-white mb-3">Cash Flow</h3>
        <Row label="NOI" value={formatCurrency(metrics.noi)} />
        <Row label="− Debt Service" value={formatCurrency(metrics.annualDebtService)} negative />
        <div className="border-t mt-2 pt-2" style={{ borderColor: 'var(--border)' }}>
          <Row label="Cash Flow After Debt" value={formatCurrency(metrics.cashFlowAfterDebt)} bold />
          <Row label="− CapEx Reserve" value={formatCurrency(metrics.capexReserveAnnual)} negative />
          <Row label="Net Cash Flow" value={formatCurrency(metrics.netCashFlowAfterCapex - metrics.capexReserveAnnual)} bold final />
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, bold, negative, final }: {
  label: string;
  value: string;
  bold?: boolean;
  negative?: boolean;
  final?: boolean;
}) {
  return (
    <div className={cn('flex justify-between items-center py-1', final && 'pt-2 border-t')} style={{ borderColor: final ? 'var(--border)' : undefined }}>
      <span className={cn('text-sm', bold ? 'font-semibold text-white' : '')} style={{ color: !bold ? 'var(--text-muted)' : undefined }}>
        {label}
      </span>
      <span className={cn('text-sm font-mono', bold ? 'font-bold text-white' : '', negative ? '' : '')} style={{ color: negative ? 'var(--red)' : undefined }}>
        {value}
      </span>
    </div>
  );
}
