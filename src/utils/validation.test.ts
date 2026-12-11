import { describe, expect, it } from 'vitest';
import { sanitizeField, sanitizeNumericInput, validateField, validateForm } from './validation';

describe('sanitizeNumericInput', () => {
  it.each([
    ['', ''],
    ['0500', '500'],
    ['000', '0'],
    ['-250', '250'],
    ['+250', '250'],
    ['1e5', '15'],
    ['5,00,000', '500000'],
    ['₹ 75000', '75000'],
  ])('integers: %j -> %j', (raw, expected) => {
    expect(sanitizeNumericInput(raw)).toBe(expected);
  });

  it.each([
    ['10.5', '10.5'],
    ['10.', '10.'],
    ['.5', '0.5'],
    ['00.25', '0.25'],
    ['12.345', '12.34'],
    ['1.2.', '1.2'],
  ])('decimals: %j -> %j', (raw, expected) => {
    expect(sanitizeNumericInput(raw, 2)).toBe(expected);
  });

  it('drops the fraction for whole-number fields', () => {
    expect(sanitizeNumericInput('500000.75')).toBe('500000');
  });

  it('caps the number of integer digits', () => {
    expect(sanitizeField('principal', '12345678901', 'years')).toBe('123456789');
    expect(sanitizeField('tenure', '36000', 'months')).toBe('3600');
  });
});

describe('validateField', () => {
  it('asks for a value when the field is empty', () => {
    expect(validateField('principal', '', 'years')).toBe('Enter a loan amount');
    expect(validateField('rate', '  ', 'years')).toBe('Enter an interest rate');
  });

  it('flags values that are not numbers', () => {
    expect(validateField('rate', '.', 'years')).toBe('Enter a valid number');
  });

  it('enforces min and max for the loan amount', () => {
    expect(validateField('principal', '9999', 'years')).toBe('Loan amount must be at least ₹10,000');
    expect(validateField('principal', '100000001', 'years')).toBe(
      "Loan amount can't be more than ₹1,00,00,000",
    );
    expect(validateField('principal', '10000', 'years')).toBeUndefined();
    expect(validateField('principal', '10000000', 'years')).toBeUndefined();
  });

  it('allows 0% but not more than 36%', () => {
    expect(validateField('rate', '0', 'years')).toBeUndefined();
    expect(validateField('rate', '36', 'years')).toBeUndefined();
    expect(validateField('rate', '36.01', 'years')).toBe("Interest rate can't be more than 36%");
    expect(validateField('rate', '-1', 'years')).toBe('Interest rate must be at least 0%');
  });

  it('uses the limits of the selected tenure unit', () => {
    expect(validateField('tenure', '30', 'years')).toBeUndefined();
    expect(validateField('tenure', '31', 'years')).toBe("Tenure can't be more than 30 years");
    expect(validateField('tenure', '0.5', 'years')).toBe('Tenure must be at least 1 year');
    expect(validateField('tenure', '360', 'months')).toBeUndefined();
    expect(validateField('tenure', '361', 'months')).toBe("Tenure can't be more than 360 months");
    expect(validateField('tenure', '0', 'months')).toBe('Tenure must be at least 1 month');
  });
});

describe('validateForm', () => {
  it('returns numeric input with tenure in months when valid', () => {
    const { errors, input } = validateForm({
      principal: '500000',
      rate: '10.5',
      tenure: '1.5',
      tenureUnit: 'years',
    });

    expect(errors).toEqual({});
    expect(input).toEqual({ principal: 500_000, annualRate: 10.5, tenureMonths: 18 });
  });

  it('returns field errors and no input when anything is invalid', () => {
    const { errors, input } = validateForm({
      principal: '',
      rate: '40',
      tenure: '12',
      tenureUnit: 'months',
    });

    expect(input).toBeNull();
    expect(errors).toEqual({
      principal: 'Enter a loan amount',
      rate: "Interest rate can't be more than 36%",
    });
  });
});
