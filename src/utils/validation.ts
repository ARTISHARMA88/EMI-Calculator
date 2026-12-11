import type {
  EmiField,
  EmiFormValues,
  FieldRule,
  TenureUnit,
  ValidationErrors,
  ValidationResult,
} from '../types/emi';
import { formatINR, pluralize, toMonths } from './emiCalculator';

type RuleKey = 'principal' | 'rate' | TenureUnit;

// 0% is allowed on purpose, for no-cost EMI offers
export const FIELD_RULES = {
  principal: { min: 10_000, max: 1_00_00_000, step: 10_000, decimals: 0 },
  rate: { min: 0, max: 36, step: 0.05, decimals: 2 },
  years: { min: 1, max: 30, step: 1, decimals: 2 },
  months: { min: 1, max: 360, step: 1, decimals: 0 },
} satisfies Record<RuleKey, FieldRule>;

const FIELDS: EmiField[] = ['principal', 'rate', 'tenure'];

const LABELS: Record<EmiField, string> = {
  principal: 'Loan amount',
  rate: 'Interest rate',
  tenure: 'Tenure',
};

const EMPTY_MESSAGES: Record<EmiField, string> = {
  principal: 'Enter a loan amount',
  rate: 'Enter an interest rate',
  tenure: 'Enter a loan tenure',
};

const FORMATTERS: Record<RuleKey, (value: number) => string> = {
  principal: formatINR,
  rate: (value) => `${value}%`,
  years: (value) => pluralize(value, 'year'),
  months: (value) => pluralize(value, 'month'),
};

function ruleKey(field: EmiField, unit: TenureUnit): RuleKey {
  return field === 'tenure' ? unit : field;
}

export function getFieldRule(field: EmiField, unit: TenureUnit): FieldRule {
  return FIELD_RULES[ruleKey(field, unit)];
}

export function formatFieldValue(field: EmiField, unit: TenureUnit, value: number): string {
  return FORMATTERS[ruleKey(field, unit)](value);
}

// Keeps digits and one dot, drops leading zeros and extra decimals
export function sanitizeNumericInput(raw: string, decimals = 0, maxIntDigits = 9): string {
  const [intPart = '', ...fraction] = raw.replace(/[^\d.]/g, '').split('.');
  const integer = intPart.replace(/^0+(?=\d)/, '').slice(0, maxIntDigits);

  if (fraction.length === 0 || decimals === 0) return integer;
  return `${integer || '0'}.${fraction.join('').slice(0, decimals)}`;
}

export function sanitizeField(field: EmiField, raw: string, unit: TenureUnit): string {
  const { max, decimals } = getFieldRule(field, unit);
  // one extra digit so an out-of-range value can still be typed and flagged
  const maxIntDigits = String(Math.trunc(max)).length + 1;
  return sanitizeNumericInput(raw, decimals, maxIntDigits);
}

export function parseNumber(raw: string): number | null {
  if (raw.trim() === '') return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

export function validateField(field: EmiField, raw: string, unit: TenureUnit): string | undefined {
  if (raw.trim() === '') return EMPTY_MESSAGES[field];

  const value = parseNumber(raw);
  if (value === null) return 'Enter a valid number';

  const { min, max } = getFieldRule(field, unit);
  if (value < min) return `${LABELS[field]} must be at least ${formatFieldValue(field, unit, min)}`;
  if (value > max) return `${LABELS[field]} can't be more than ${formatFieldValue(field, unit, max)}`;

  return undefined;
}

export function validateForm(values: EmiFormValues): ValidationResult {
  const errors: ValidationErrors = {};

  for (const field of FIELDS) {
    const error = validateField(field, values[field], values.tenureUnit);
    if (error) errors[field] = error;
  }

  if (Object.keys(errors).length > 0) return { errors, input: null };

  return {
    errors,
    input: {
      principal: Number(values.principal),
      annualRate: Number(values.rate),
      tenureMonths: toMonths(Number(values.tenure), values.tenureUnit),
    },
  };
}
