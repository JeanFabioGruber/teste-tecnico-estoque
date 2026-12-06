import { useId } from 'react';
import { acceptMoneyText } from '../money/money';

interface MoneyFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function MoneyField({ label, value, onChange }: MoneyFieldProps) {
  const id = useId();
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <div className="money">
        <span aria-hidden="true">R$</span>
        <input
          id={id}
          required
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(acceptMoneyText(event.target.value, value))}
        />
      </div>
    </div>
  );
}
