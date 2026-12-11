import type { ChangeEvent, CSSProperties, ReactNode } from 'react';
import type { FieldRule } from '../types/emi';
import { parseNumber } from '../utils/validation';

interface InputControlProps {
  id: string;
  label: string;
  value: string;
  rule: FieldRule;
  inputMode: 'numeric' | 'decimal';
  formatValue: (value: number) => string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  prefix?: string;
  suffix?: string;
  addon?: ReactNode;
}

export function InputControl({
  id,
  label,
  value,
  rule,
  inputMode,
  formatValue,
  onChange,
  error,
  hint,
  prefix,
  suffix,
  addon,
}: InputControlProps) {
  const { min, max, step } = rule;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  // slider stays usable even when the text field is empty or out of range
  const numeric = parseNumber(value);
  const sliderValue = numeric === null ? min : Math.min(Math.max(numeric, min), max);
  const fill = ((sliderValue - min) / (max - min)) * 100;

  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value);

  return (
    <div className="field">
      <div className="field__header">
        <label htmlFor={id} className="field__label">
          {label}
        </label>
        {hint && (
          <span id={hintId} className="field__hint">
            {hint}
          </span>
        )}
      </div>

      <div className="field__row">
        <div className={`field__box${error ? ' field__box--error' : ''}`}>
          {prefix && (
            <span className="field__affix" aria-hidden="true">
              {prefix}
            </span>
          )}
          <input
            id={id}
            className="field__input"
            type="text"
            inputMode={inputMode}
            enterKeyHint="done"
            autoComplete="off"
            spellCheck={false}
            value={value}
            onChange={handleChange}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
          />
          {suffix && (
            <span className="field__affix" aria-hidden="true">
              {suffix}
            </span>
          )}
        </div>
        {addon}
      </div>

      {error && (
        <p id={errorId} className="field__error">
          {error}
        </p>
      )}

      <input
        type="range"
        className="slider"
        min={min}
        max={max}
        step={step}
        value={sliderValue}
        onChange={handleChange}
        aria-label={`${label} slider`}
        aria-valuetext={formatValue(sliderValue)}
        style={{ '--fill': `${fill}%` } as CSSProperties}
      />
      <div className="field__scale" aria-hidden="true">
        <span>{formatValue(min)}</span>
        <span>{formatValue(max)}</span>
      </div>
    </div>
  );
}
