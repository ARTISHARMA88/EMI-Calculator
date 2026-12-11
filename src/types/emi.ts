export type TenureUnit = 'years' | 'months';

export type EmiField = 'principal' | 'rate' | 'tenure';

// Raw input text, kept as strings so a field can be empty while typing
export interface EmiFormValues {
  principal: string;
  rate: string;
  tenure: string;
  tenureUnit: TenureUnit;
}

export interface EmiInput {
  principal: number;
  annualRate: number;
  tenureMonths: number;
}

export interface EmiResult {
  emi: number;
  totalInterest: number;
  totalPayment: number;
}

export interface FieldRule {
  min: number;
  max: number;
  step: number;
  decimals: number;
}

export type ValidationErrors = Partial<Record<EmiField, string>>;

export interface ValidationResult {
  errors: ValidationErrors;
  input: EmiInput | null; // null until every field is valid
}
