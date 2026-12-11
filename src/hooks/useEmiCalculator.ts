import { useCallback, useMemo, useState } from 'react';
import type { EmiField, EmiFormValues, TenureUnit } from '../types/emi';
import { calculateEmi, convertTenure } from '../utils/emiCalculator';
import { parseNumber, sanitizeField, validateForm } from '../utils/validation';

export const DEFAULT_VALUES: EmiFormValues = {
  principal: '500000',
  rate: '10.5',
  tenure: '5',
  tenureUnit: 'years',
};

export function useEmiCalculator(initialValues: EmiFormValues = DEFAULT_VALUES) {
  const [values, setValues] = useState(initialValues);

  const setField = useCallback((field: EmiField, raw: string) => {
    setValues((prev) => ({ ...prev, [field]: sanitizeField(field, raw, prev.tenureUnit) }));
  }, []);

  // Same duration in the new unit, e.g. 5 years -> 60 months
  const setTenureUnit = useCallback((unit: TenureUnit) => {
    setValues((prev) => {
      if (prev.tenureUnit === unit) return prev;

      const current = parseNumber(prev.tenure);
      const tenure = current === null ? '' : String(convertTenure(current, prev.tenureUnit, unit));
      return { ...prev, tenure, tenureUnit: unit };
    });
  }, []);

  const reset = useCallback(() => setValues(initialValues), [initialValues]);

  const { errors, input } = useMemo(() => validateForm(values), [values]);
  const result = useMemo(() => (input ? calculateEmi(input) : null), [input]);

  return { values, errors, input, result, setField, setTenureUnit, reset };
}
