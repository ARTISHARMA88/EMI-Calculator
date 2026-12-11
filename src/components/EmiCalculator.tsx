import { useEmiCalculator } from '../hooks/useEmiCalculator';
import { useInView } from '../hooks/useInView';
import { formatINR, formatTenure, pluralize, toMonths } from '../utils/emiCalculator';
import { formatFieldValue, getFieldRule, parseNumber } from '../utils/validation';
import { EmiSummaryCard } from './EmiSummaryCard';
import { InputControl } from './InputControl';
import { UnitToggle } from './UnitToggle';

export function EmiCalculator() {
  const { values, errors, input, result, setField, setTenureUnit, reset } = useEmiCalculator();
  const { ref: heroRef, inView: heroVisible } = useInView<HTMLDivElement>();
  const unit = values.tenureUnit;

  const principal = parseNumber(values.principal);
  const tenure = parseNumber(values.tenure);
  const tenureMonths = tenure !== null && !errors.tenure ? toMonths(tenure, unit) : null;

  const principalHint = principal !== null ? formatINR(principal) : undefined;
  let tenureHint: string | undefined;
  if (tenureMonths !== null) {
    tenureHint = unit === 'years' ? pluralize(tenureMonths, 'month') : formatTenure(tenureMonths);
  }

  const showStickyBar = !heroVisible && result !== null;

  return (
    <div className="page">
      <main className="calculator">
        <header className="calculator__header">
          <div>
            <h1 className="calculator__title">EMI Calculator</h1>
            <p className="calculator__subtitle">See what your loan costs each month</p>
          </div>
          <button type="button" className="text-button" onClick={reset}>
            Reset
          </button>
        </header>

        <EmiSummaryCard input={input} result={result} heroRef={heroRef} />

        <section className="calculator__inputs" aria-label="Loan details">
          <InputControl
            id="principal"
            label="Loan amount"
            prefix="₹"
            inputMode="numeric"
            value={values.principal}
            rule={getFieldRule('principal', unit)}
            formatValue={(n) => formatFieldValue('principal', unit, n)}
            hint={principalHint}
            error={errors.principal}
            onChange={(value) => setField('principal', value)}
          />

          <InputControl
            id="rate"
            label="Interest rate"
            suffix="% p.a."
            inputMode="decimal"
            value={values.rate}
            rule={getFieldRule('rate', unit)}
            formatValue={(n) => formatFieldValue('rate', unit, n)}
            error={errors.rate}
            onChange={(value) => setField('rate', value)}
          />

          <InputControl
            id="tenure"
            label="Loan tenure"
            suffix={unit === 'years' ? 'yrs' : 'mo'}
            // years can be fractional after converting from months (18 mo = 1.5 yrs)
            inputMode={unit === 'years' ? 'decimal' : 'numeric'}
            value={values.tenure}
            rule={getFieldRule('tenure', unit)}
            formatValue={(n) => formatFieldValue('tenure', unit, n)}
            hint={tenureHint}
            error={errors.tenure}
            onChange={(value) => setField('tenure', value)}
            addon={<UnitToggle value={unit} onChange={setTenureUnit} />}
          />
        </section>
      </main>

      <div className={`sticky-emi${showStickyBar ? ' sticky-emi--visible' : ''}`} aria-hidden="true">
        <span>Monthly EMI</span>
        <strong>{result ? formatINR(result.emi) : '–'}</strong>
      </div>
    </div>
  );
}
