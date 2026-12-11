import type { Ref } from 'react';
import type { EmiInput, EmiResult } from '../types/emi';
import { formatINR, formatTenure } from '../utils/emiCalculator';
import { BreakdownBar } from './BreakdownBar';

interface EmiSummaryCardProps {
  input: EmiInput | null;
  result: EmiResult | null;
  heroRef?: Ref<HTMLDivElement>;
}

const PLACEHOLDER = '₹ –';

export function EmiSummaryCard({ input, result, heroRef }: EmiSummaryCardProps) {
  const ready = input !== null && result !== null;

  return (
    <section className={`summary${ready ? '' : ' summary--empty'}`} aria-labelledby="emi-label">
      <div className="summary__hero" ref={heroRef}>
        <p id="emi-label" className="summary__label">
          Monthly EMI
        </p>
        <output className="summary__emi" htmlFor="principal rate tenure" aria-labelledby="emi-label">
          {ready ? formatINR(result.emi) : PLACEHOLDER}
        </output>
        <p className="summary__meta">
          {ready
            ? `${formatTenure(input.tenureMonths)} at ${input.annualRate}% p.a.`
            : 'Fix the highlighted fields to see your EMI'}
        </p>
      </div>

      <BreakdownBar
        principal={ready ? input.principal : 0}
        interest={ready ? result.totalInterest : 0}
      />

      <dl className="summary__stats">
        <div>
          <dt>Total interest</dt>
          <dd>{ready ? formatINR(result.totalInterest) : PLACEHOLDER}</dd>
        </div>
        <div>
          <dt>Total payment</dt>
          <dd>{ready ? formatINR(result.totalPayment) : PLACEHOLDER}</dd>
        </div>
      </dl>
    </section>
  );
}
