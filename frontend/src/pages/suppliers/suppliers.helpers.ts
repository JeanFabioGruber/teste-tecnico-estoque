import type { SupplierInput } from '../../api/api.types';
import { normalizeTaxId } from '../../tax-id/tax-id';
import type { SupplierFormValues } from './suppliers.types';

export function buildSupplierInput(values: SupplierFormValues): SupplierInput {
  const input: SupplierInput = { name: values.name.trim() };
  const taxId = normalizeTaxId(values.taxId);
  if (taxId) {
    input.taxId = taxId;
  }
  return input;
}
