import { describe, expect, it } from 'vitest';
import { buildSupplierInput } from './suppliers.helpers';

describe('suppliers helpers', () => {
  it('sends the CNPJ without its mask and the name without the spaces around it', () => {
    expect(
      buildSupplierInput({ name: ' Distribuidora Sul ', taxId: '11.222.333/0001-81' }),
    ).toEqual({ name: 'Distribuidora Sul', taxId: '11222333000181' });
  });

  it('leaves the CNPJ out when the field is empty', () => {
    expect(buildSupplierInput({ name: 'Oficina do Bairro', taxId: '  ' })).toEqual({
      name: 'Oficina do Bairro',
    });
  });
});
