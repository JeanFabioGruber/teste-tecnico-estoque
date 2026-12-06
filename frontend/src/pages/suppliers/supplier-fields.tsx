import { Field } from '../../components/field';
import { SUPPLIER_NAME_MAX_LENGTH, TAX_ID_TEXT_MAX_LENGTH } from './suppliers.constants';
import type { SupplierFormValues } from './suppliers.types';

const TEXTS = {
  name: 'Nome',
  taxId: 'CNPJ',
};

interface SupplierFieldsProps {
  values: SupplierFormValues;
  onChange: (values: SupplierFormValues) => void;
}

export function SupplierFields({ values, onChange }: SupplierFieldsProps) {
  return (
    <>
      <Field label={TEXTS.name}>
        <input
          required
          autoFocus
          maxLength={SUPPLIER_NAME_MAX_LENGTH}
          value={values.name}
          onChange={(event) => onChange({ ...values, name: event.target.value })}
        />
      </Field>
      <Field label={TEXTS.taxId}>
        <input
          maxLength={TAX_ID_TEXT_MAX_LENGTH}
          autoComplete="off"
          value={values.taxId}
          onChange={(event) => onChange({ ...values, taxId: event.target.value })}
        />
      </Field>
    </>
  );
}
