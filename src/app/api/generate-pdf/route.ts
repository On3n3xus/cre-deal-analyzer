import { NextRequest, NextResponse } from 'next/server';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { input, metrics } = body;

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 20;

  // Header
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 30, 30);
  doc.text('Deal Analysis Report', 14, y);
  y += 8;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, 14, y);
  y += 14;

  // Property Info
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 30, 30);
  doc.text(input.propertyName || 'Unnamed Property', 14, y);
  y += 7;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(80, 80, 80);
  if (input.address) doc.text(input.address, 14, y);
  y += 5;
  doc.text(`${input.propertyType} | Built ${input.yearBuilt || 'N/A'} | ${Number(input.squareFootage || 0).toLocaleString()} SF | ${input.numberOfUnits || 0} Units`, 14, y);
  y += 12;

  // Verdict
  const verdictColor = metrics.verdict === 'strong' ? [34, 197, 94] : metrics.verdict === 'moderate' ? [234, 179, 8] : [239, 68, 68];
  doc.setFillColor(verdictColor[0], verdictColor[1], verdictColor[2]);
  doc.roundedRect(14, y - 4, 80, 10, 2, 2, 'F');
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(`VERDICT: ${metrics.verdict.toUpperCase()}`, 20, y + 3);
  y += 14;

  // Key Metrics Table
  doc.setTextColor(30, 30, 30);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Key Metrics', 14, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    head: [['Metric', 'Value']],
    body: [
      ['Cap Rate', `${metrics.capRate.toFixed(2)}%`],
      ['Cash on Cash Return', `${metrics.cashOnCash.toFixed(2)}%`],
      ['DSCR', `${metrics.dscr === Infinity ? '∞' : metrics.dscr.toFixed(2) + 'x'}`],
      ['NOI', `$${metrics.noi.toLocaleString('en-US', { maximumFractionDigits: 0 })}`],
      ['Purchase Price', `$${Number(input.purchasePrice).toLocaleString('en-US')}`],
      ['Cash Invested', `$${metrics.totalCashInvested.toLocaleString('en-US', { maximumFractionDigits: 0 })}`],
      ['Monthly Payment', `$${metrics.monthlyPayment.toLocaleString('en-US', { maximumFractionDigits: 0 })}`],
      ['LTV', `${(metrics.ltv * 100).toFixed(1)}%`],
    ],
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246], fontSize: 10 },
    bodyStyles: { fontSize: 10 },
    margin: { left: 14, right: 14 },
  });

  y = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 60;
  y += 10;

  // Income & Expense
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Income & Expenses', 14, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    head: [['Item', 'Annual']],
    body: [
      ['Gross Annual Income', `$${Number(input.grossAnnualIncome).toLocaleString('en-US')}`],
      [`Vacancy (${input.vacancyRate}%)`, `($${(Number(input.grossAnnualIncome) * input.vacancyRate / 100).toLocaleString('en-US', { maximumFractionDigits: 0 })})`],
      ['Other Income', `$${Number(input.otherIncome).toLocaleString('en-US')}`],
      ['Effective Gross Income', `$${metrics.effectiveGrossIncome.toLocaleString('en-US', { maximumFractionDigits: 0 })}`],
      ['', ''],
      ['Property Tax', `$${Number(input.propertyTax).toLocaleString('en-US')}`],
      ['Insurance', `$${Number(input.insurance).toLocaleString('en-US')}`],
      ['Maintenance', `$${Number(input.maintenance).toLocaleString('en-US')}`],
      ['Management Fee', `$${(metrics.effectiveGrossIncome * input.managementFee / 100).toLocaleString('en-US', { maximumFractionDigits: 0 })}`],
      ['Utilities', `$${Number(input.utilities).toLocaleString('en-US')}`],
      ['Miscellaneous', `$${Number(input.miscellaneous).toLocaleString('en-US')}`],
      ['CapEx Reserve', `$${metrics.capexReserveAnnual.toLocaleString('en-US', { maximumFractionDigits: 0 })}`],
      ['', ''],
      ['Total Expenses', `$${metrics.totalExpenses.toLocaleString('en-US', { maximumFractionDigits: 0 })}`],
      ['Net Operating Income', `$${metrics.noi.toLocaleString('en-US', { maximumFractionDigits: 0 })}`],
    ],
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246], fontSize: 10 },
    bodyStyles: { fontSize: 9 },
    margin: { left: 14, right: 14 },
  });

  y = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 120;
  y += 10;

  // Verdict Notes
  if (y > 250) { doc.addPage(); y = 20; }
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Analysis Notes', 14, y);
  y += 8;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(80, 80, 80);
  metrics.verdictReasons.forEach((reason: string) => {
    doc.text(`• ${reason}`, 18, y);
    y += 6;
  });

  // Footer
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFontSize(8);
  doc.setTextColor(160, 160, 160);
  doc.text('CRE Deal Analyzer — Generated automatically. Not financial advice.', 14, pageHeight - 10);

  const pdfBuffer = Buffer.from(doc.output('arraybuffer'));

  return new NextResponse(pdfBuffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="deal-analysis-${(input.propertyName || 'property').replace(/\s+/g, '-').toLowerCase()}.pdf"`,
    },
  });
}
