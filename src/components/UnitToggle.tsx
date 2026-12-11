import type { TenureUnit } from '../types/emi';

interface UnitToggleProps {
  value: TenureUnit;
  onChange: (unit: TenureUnit) => void;
}

const OPTIONS: { unit: TenureUnit; label: string }[] = [
  { unit: 'years', label: 'Years' },
  { unit: 'months', label: 'Months' },
];

export function UnitToggle({ value, onChange }: UnitToggleProps) {
  return (
    <div className="toggle" role="group" aria-label="Tenure unit">
      {OPTIONS.map(({ unit, label }) => (
        <button
          key={unit}
          type="button"
          className="toggle__option"
          aria-pressed={value === unit}
          onClick={() => onChange(unit)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
