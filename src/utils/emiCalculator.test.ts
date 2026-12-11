import { describe, expect, it } from 'vitest';
import {
  calculateEmi,
  convertTenure,
  formatINR,
  formatTenure,
  roundTo,
  toMonths,
} from './emiCalculator';

describe('calculateEmi', () => {
  it('matches the standard reducing-balance result', () => {
    expect(calculateEmi({ principal: 100_000, annualRate: 12, tenureMonths: 12 })).toEqual({
      emi: 8884.88,
      totalInterest: 6618.55,
      totalPayment: 106618.55,
    });
  });

  it('handles the default calculator values', () => {
    expect(calculateEmi({ principal: 500_000, annualRate: 10.5, tenureMonths: 60 })).toEqual({
      emi: 10746.95,
      totalInterest: 144817.01,
      totalPayment: 644817.01,
    });
  });

  it('splits the principal evenly at 0% interest', () => {
    expect(calculateEmi({ principal: 120_000, annualRate: 0, tenureMonths: 12 })).toEqual({
      emi: 10_000,
      totalInterest: 0,
      totalPayment: 120_000,
    });
  });

  it('rounds the 0% EMI when it does not divide evenly', () => {
    const result = calculateEmi({ principal: 100_000, annualRate: 0, tenureMonths: 7 });
    expect(result?.emi).toBe(14285.71);
    expect(result?.totalInterest).toBe(0);
  });

  it('charges one month of interest for a 1-month tenure', () => {
    expect(calculateEmi({ principal: 50_000, annualRate: 12, tenureMonths: 1 })).toEqual({
      emi: 50_500,
      totalInterest: 500,
      totalPayment: 50_500,
    });
  });

  it('stays precise for very small rates', () => {
    const result = calculateEmi({ principal: 100_000, annualRate: 0.01, tenureMonths: 12 });
    expect(result?.emi).toBe(8333.78);
    expect(result?.totalInterest).toBe(5.42);
  });

  it('handles the upper limits without overflow', () => {
    const result = calculateEmi({ principal: 1_00_00_000, annualRate: 36, tenureMonths: 360 });
    expect(result?.emi).toBe(300007.17);
    expect(Number.isFinite(result?.totalPayment)).toBe(true);
  });

  it('keeps principal + interest equal to total payment', () => {
    const result = calculateEmi({ principal: 7_35_000, annualRate: 8.65, tenureMonths: 84 });
    expect(result).not.toBeNull();
    expect(roundTo(735_000 + result!.totalInterest)).toBe(result!.totalPayment);
  });

  it.each([
    { principal: 0, annualRate: 10, tenureMonths: 12 },
    { principal: -5000, annualRate: 10, tenureMonths: 12 },
    { principal: 100_000, annualRate: -1, tenureMonths: 12 },
    { principal: 100_000, annualRate: 10, tenureMonths: 0 },
    { principal: 100_000, annualRate: 10, tenureMonths: 12.5 },
    { principal: Number.NaN, annualRate: 10, tenureMonths: 12 },
    { principal: 100_000, annualRate: Number.POSITIVE_INFINITY, tenureMonths: 12 },
  ])('returns null for invalid input %o', (input) => {
    expect(calculateEmi(input)).toBeNull();
  });
});

describe('tenure conversion', () => {
  it('converts years to months', () => {
    expect(toMonths(5, 'years')).toBe(60);
    expect(toMonths(1.5, 'years')).toBe(18);
    expect(toMonths(36, 'months')).toBe(36);
  });

  it('converts between units for the toggle', () => {
    expect(convertTenure(5, 'years', 'months')).toBe(60);
    expect(convertTenure(18, 'months', 'years')).toBe(1.5);
    expect(convertTenure(7, 'months', 'years')).toBe(0.58);
    expect(convertTenure(12, 'months', 'months')).toBe(12);
  });

  it('round-trips every month value without drift', () => {
    for (let months = 1; months <= 360; months++) {
      const years = convertTenure(months, 'months', 'years');
      expect(convertTenure(years, 'years', 'months')).toBe(months);
    }
  });
});

describe('formatting', () => {
  it('uses Indian digit grouping', () => {
    expect(formatINR(125_000)).toBe('₹1,25,000');
    expect(formatINR(1_00_00_000)).toBe('₹1,00,00,000');
    expect(formatINR(10746.95)).toBe('₹10,747');
  });

  it('rounds currency values that are awkward in binary', () => {
    expect(roundTo(1.005)).toBe(1.01);
    expect(roundTo(2.675)).toBe(2.68);
    expect(roundTo(0.1 + 0.2)).toBe(0.3);
  });

  it('describes a tenure in words', () => {
    expect(formatTenure(60)).toBe('5 years');
    expect(formatTenure(18)).toBe('1 year 6 months');
    expect(formatTenure(1)).toBe('1 month');
  });
});
