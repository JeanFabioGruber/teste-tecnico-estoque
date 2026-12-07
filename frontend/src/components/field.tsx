import type { ReactNode } from 'react';

interface FieldProps {
  label: string;
  wide?: boolean;
  children: ReactNode;
}

export function Field({ label, wide = false, children }: FieldProps) {
  return (
    <label className={wide ? 'field wide' : 'field'}>
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}
