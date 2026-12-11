import type { EmiInput, EmiResult, TenureUnit } from '../types/emi';

// Relative epsilon so values like 1.005 or 2.675 don't round down
export function roundTo(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor * (1 + Number.EPSILON)) / factor;
}

function isValidInput({ principal, annualRate, tenureMonths }: EmiInput): boolean {
  return (
    Number.isFinite(principal) &&
    principal > 0 &&
    Number.isFinite(annualRate) &&
    annualRate >= 0 &&
    Number.isInteger(tenureMonths) &&
    tenureMonths >= 1
  );
}

// Reducing-balance EMI. Returns null for input that can't form a loan.
export function calculateEmi(input: EmiInput): EmiResult | null {
  if (!isValidInput(input)) return null;

  const { principal, annualRate, tenureMonths: n } = input;
  const r = annualRate / 12 / 100;

  // 0% loan: the formula divides by zero, so split the principal evenly
  if (r === 0) {
    return { emi: roundTo(principal / n), totalInterest: 0, totalPayment: roundTo(principal) };
  }

  // (1 + r)^n - 1, computed with expm1/log1p to keep precision for small r
  const growth = Math.expm1(n * Math.log1p(r));
  const emi = Number.isFinite(growth) ? (principal * r * (growth + 1)) / growth : principal * r;
  const totalPayment = emi * n;

  return {
    emi: roundTo(emi),
    totalInterest: roundTo(totalPayment - principal),
    totalPayment: roundTo(totalPayment),
  };
}

export function toMonths(value: number, unit: TenureUnit): number {
  return Math.round(unit === 'years' ? value * 12 : value);
}

// Converts the visible tenure value when the unit is switched
export function convertTenure(value: number, from: TenureUnit, to: TenureUnit): number {
  if (from === to) return value;
  return to === 'months' ? Math.round(value * 12) : roundTo(value / 12);
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
  return inrFormatter.format(amount);
}

export function pluralize(count: number, word: string): string {
  return `${count} ${count === 1 ? word : `${word}s`}`;
}

// 18 -> "1 year 6 months"
export function formatTenure(totalMonths: number): string {
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts: string[] = [];

  if (years > 0) parts.push(pluralize(years, 'year'));
  if (months > 0) parts.push(pluralize(months, 'month'));

  return parts.join(' ') || pluralize(0, 'month');
}
