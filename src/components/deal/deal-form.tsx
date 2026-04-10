'use client';

import { useState } from 'react';
import { DealInput } from '@/lib/analysis';
import { Building2, DollarSign, TrendingUp, Receipt } from 'lucide-react';

export interface DealFormProps {
  input: DealInput;
  onChange: (input: DealInput) => void;
}

function FieldGroup({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <h3 className="font-semibold text-sm text-white">{title}</h3>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {children}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = 'number' }: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  // Use displayValue so the field can be empty while editing (not forced to 0)
  const [draft, setDraft] = useState<string | null>(null);
  const displayValue = draft !== null ? draft : value;

  return (
    <div>
      <label>{label}</label>
      <input
        type={type}
        value={displayValue}
        onChange={(e) => {
          setDraft(e.target.value);
          onChange(e.target.value);
        }}
        onBlur={() => setDraft(null)}
        placeholder={placeholder}
      />
    </div>
  );
}

export function DealForm({ input, onChange }: DealFormProps) {
  const set = (key: keyof DealInput) => (v: string) => {
    if (v === '' || v === '.') {
      onChange({ ...input, [key]: 0 });
    } else {
      const num = Number(v);
      if (!isNaN(num)) onChange({ ...input, [key]: num });
    }
  };

  const setStr = (key: keyof DealInput) => (v: string) => {
    onChange({ ...input, [key]: v });
  };

  return (
    <div className="flex flex-col gap-4">
      <FieldGroup title="Property" icon={<Building2 className="h-4 w-4 text-blue-400" />}>
        <div className="col-span-2 md:col-span-3">
          <label>Property Name</label>
          <input type="text" value={input.propertyName} onChange={(e) => setStr('propertyName')(e.target.value)} placeholder="e.g. Oakwood Shopping Center" />
        </div>
        <div className="col-span-2 md:col-span-3">
          <label>Address</label>
          <input type="text" value={input.address} onChange={(e) => setStr('address')(e.target.value)} placeholder="123 Main St, Dallas, TX 75201" />
        </div>
        <div>
          <label>Type</label>
          <select value={input.propertyType} onChange={(e) => setStr('propertyType')(e.target.value)}>
            <option value="multifamily">Multifamily</option>
            <option value="retail">Retail</option>
            <option value="office">Office</option>
            <option value="industrial">Industrial</option>
            <option value="mixed_use">Mixed Use</option>
            <option value="special purpose">Special Purpose</option>
          </select>
        </div>
        <Field label="Year Built" value={input.yearBuilt} onChange={set('yearBuilt')} placeholder="2005" />
        <Field label="Sq Ft" value={input.squareFootage} onChange={set('squareFootage')} placeholder="25000" />
        <Field label="Units" value={input.numberOfUnits} onChange={set('numberOfUnits')} placeholder="24" />
      </FieldGroup>

      <FieldGroup title="Acquisition" icon={<DollarSign className="h-4 w-4 text-green-400" />}>
        <Field label="Asking Price" value={input.askingPrice} onChange={set('askingPrice')} placeholder="3500000" />
        <Field label="Purchase Price" value={input.purchasePrice} onChange={set('purchasePrice')} placeholder="3200000" />
        <Field label="Closing Costs" value={input.closingCosts} onChange={set('closingCosts')} placeholder="50000" />
        <Field label="Loan Amount" value={input.loanAmount} onChange={set('loanAmount')} placeholder="2240000" />
        <Field label="Interest Rate %" value={input.interestRate} onChange={set('interestRate')} placeholder="6.5" />
        <Field label="Loan Term (yrs)" value={input.loanTermYears} onChange={set('loanTermYears')} placeholder="30" />
      </FieldGroup>

      <FieldGroup title="Income (Annual)" icon={<TrendingUp className="h-4 w-4 text-emerald-400" />}>
        <Field label="Gross Income" value={input.grossAnnualIncome} onChange={set('grossAnnualIncome')} placeholder="480000" />
        <Field label="Vacancy %" value={input.vacancyRate} onChange={set('vacancyRate')} placeholder="5" />
        <Field label="Other Income" value={input.otherIncome} onChange={set('otherIncome')} placeholder="12000" />
      </FieldGroup>

      <FieldGroup title="Expenses (Annual)" icon={<Receipt className="h-4 w-4 text-orange-400" />}>
        <Field label="Property Tax" value={input.propertyTax} onChange={set('propertyTax')} placeholder="38000" />
        <Field label="Insurance" value={input.insurance} onChange={set('insurance')} placeholder="18000" />
        <Field label="Maintenance" value={input.maintenance} onChange={set('maintenance')} placeholder="24000" />
        <Field label="Mgmt Fee %" value={input.managementFee} onChange={set('managementFee')} placeholder="8" />
        <Field label="Utilities" value={input.utilities} onChange={set('utilities')} placeholder="15000" />
        <Field label="Misc" value={input.miscellaneous} onChange={set('miscellaneous')} placeholder="5000" />
        <Field label="CapEx Reserve /Unit" value={input.capexReservePerUnit} onChange={set('capexReservePerUnit')} placeholder="250" />
      </FieldGroup>
    </div>
  );
}
