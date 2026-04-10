/**
 * CRE Deal Analysis Engine
 * All underwriting math in one place
 */

export interface DealInput {
  // Property
  propertyName: string;
  address: string;
  propertyType: string;
  yearBuilt: number;
  squareFootage: number;
  numberOfUnits: number;

  // Acquisition
  askingPrice: number;
  purchasePrice: number;
  closingCosts: number;
  loanAmount: number;
  interestRate: number;
  loanTermYears: number;

  // Income
  grossAnnualIncome: number;
  vacancyRate: number;       // percentage 0-100
  otherIncome: number;

  // Expenses (annual)
  propertyTax: number;
  insurance: number;
  maintenance: number;
  managementFee: number;     // percentage of EGI
  utilities: number;
  miscellaneous: number;

  // Capex
  capexReservePerUnit: number;
}

export interface DealMetrics {
  // Income
  effectiveGrossIncome: number;
  totalExpenses: number;
  noi: number;
  cashFlowBeforeDebt: number;

  // Returns
  capRate: number;           // NOI / Purchase Price
  cashOnCash: number;        // After-debt cash flow / cash invested
  noiPerUnit: number;
  noiPerSF: number;
  pricePerUnit: number;
  pricePerSF: number;
  expenseRatio: number;      // Expenses / EGI
  debtService: number;
  annualDebtService: number;
  dscr: number;              // NOI / Annual Debt Service
  cashFlowAfterDebt: number;
  totalCashInvested: number;
  ltv: number;
  monthlyPayment: number;
  capexReserveAnnual: number;
  netCashFlowAfterCapex: number;

  // Verdict
  verdict: 'strong' | 'moderate' | 'weak';
  verdictReasons: string[];
}

export function analyzeDeal(input: DealInput): DealMetrics {
  // Income
  const vacancyLoss = input.grossAnnualIncome * (input.vacancyRate / 100);
  const effectiveGrossIncome = input.grossAnnualIncome - vacancyLoss + input.otherIncome;

  // Expenses
  const mgmtFee = effectiveGrossIncome * (input.managementFee / 100);
  const capexReserveAnnual = input.numberOfUnits * input.capexReservePerUnit;
  const totalExpenses =
    input.propertyTax +
    input.insurance +
    input.maintenance +
    mgmtFee +
    input.utilities +
    input.miscellaneous +
    capexReserveAnnual;

  // NOI
  const noi = effectiveGrossIncome - totalExpenses;

  // Financing
  const totalCashInvested = input.purchasePrice - input.loanAmount + input.closingCosts;
  const ltv = input.loanAmount / input.purchasePrice;
  const monthlyRate = input.interestRate / 100 / 12;
  const numberOfPayments = input.loanTermYears * 12;
  const monthlyPayment =
    monthlyRate > 0
      ? (input.loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) /
        (Math.pow(1 + monthlyRate, numberOfPayments) - 1)
      : input.loanAmount / numberOfPayments;
  const annualDebtService = monthlyPayment * 12;

  // Cash flow
  const cashFlowAfterDebt = noi - annualDebtService;
  const netCashFlowAfterCapex = cashFlowAfterDebt; // capex already in expenses

  // Returns
  const capRate = input.purchasePrice > 0 ? (noi / input.purchasePrice) * 100 : 0;
  const cashOnCash = totalCashInvested > 0 ? (cashFlowAfterDebt / totalCashInvested) * 100 : 0;
  const noiPerUnit = input.numberOfUnits > 0 ? noi / input.numberOfUnits : 0;
  const noiPerSF = input.squareFootage > 0 ? noi / input.squareFootage : 0;
  const pricePerUnit = input.numberOfUnits > 0 ? input.purchasePrice / input.numberOfUnits : 0;
  const pricePerSF = input.squareFootage > 0 ? input.purchasePrice / input.squareFootage : 0;
  const expenseRatio = effectiveGrossIncome > 0 ? (totalExpenses / effectiveGrossIncome) * 100 : 0;
  const dscr = annualDebtService > 0 ? noi / annualDebtService : Infinity;

  // Verdict
  const verdictReasons: string[] = [];
  let score = 0;

  if (capRate >= 7) { score += 2; } else if (capRate >= 5) { score += 1; verdictReasons.push('Cap rate below 7%'); } else { verdictReasons.push('Cap rate below 5% — thin margin'); }
  if (dscr >= 1.5) { score += 2; } else if (dscr >= 1.25) { score += 1; verdictReasons.push('DSCR below 1.5x — tight coverage'); } else if (dscr < 1.25) { verdictReasons.push('DSCR below 1.25x — risky'); }
  if (cashOnCash >= 10) { score += 2; } else if (cashOnCash >= 5) { score += 1; } else { verdictReasons.push('Cash-on-cash below 5%'); }
  if (expenseRatio <= 35) { score += 1; } else if (expenseRatio > 45) { verdictReasons.push('High expense ratio (>45%)'); }

  const verdict = score >= 6 ? 'strong' : score >= 3 ? 'moderate' : 'weak';
  if (verdict === 'strong') verdictReasons.unshift('Deal passes key thresholds');
  if (verdict === 'weak') verdictReasons.unshift('Multiple metrics below target');

  return {
    effectiveGrossIncome,
    totalExpenses,
    noi,
    cashFlowBeforeDebt: noi,
    capRate,
    cashOnCash,
    noiPerUnit,
    noiPerSF,
    pricePerUnit,
    pricePerSF,
    expenseRatio,
    debtService: monthlyPayment,
    annualDebtService,
    dscr,
    cashFlowAfterDebt,
    totalCashInvested,
    ltv,
    monthlyPayment,
    capexReserveAnnual,
    netCashFlowAfterCapex,
    verdict,
    verdictReasons,
  };
}

export function formatCurrency(value: number): string {
  if (Math.abs(value) >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (Math.abs(value) >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

export function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`;
}

export function formatMultiplier(value: number): string {
  if (!isFinite(value)) return '∞';
  return `${value.toFixed(2)}x`;
}
