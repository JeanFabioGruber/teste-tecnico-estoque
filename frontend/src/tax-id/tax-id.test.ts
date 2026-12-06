import { describe, expect, it } from 'vitest';
import { formatTaxId, normalizeTaxId } from './tax-id';

describe('tax id', () => {
  it('takes out the mask and the spaces and puts letters in uppercase', () => {
    expect(normalizeTaxId('12.abc.345/01de-35')).toBe('12ABC34501DE35');
    expect(normalizeTaxId(' 11.222.333/0001-81 ')).toBe('11222333000181');
  });

  it('shows the CNPJ with its mask', () => {
    expect(formatTaxId('12ABC34501DE35')).toBe('12.ABC.345/01DE-35');
    expect(formatTaxId('11222333000181')).toBe('11.222.333/0001-81');
  });
});
