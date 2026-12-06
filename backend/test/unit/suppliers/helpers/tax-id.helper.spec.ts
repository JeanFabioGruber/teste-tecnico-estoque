import { isValidTaxId } from '../../../../src/suppliers/helpers/tax-id.helper';

describe('isValidTaxId', () => {
  it('accepts the alphanumeric CNPJ from the Receita Federal example', () => {
    expect(isValidTaxId('12ABC34501DE35')).toBe(true);
  });

  it('accepts a numeric CNPJ', () => {
    expect(isValidTaxId('11222333000181')).toBe(true);
  });

  it('refuses a CNPJ whose check digits do not match', () => {
    expect(isValidTaxId('12ABC34501DE36')).toBe(false);
    expect(isValidTaxId('11222333000180')).toBe(false);
  });

  it('refuses a CNPJ typed with its mask, in lowercase or with letters in the check digits', () => {
    expect(isValidTaxId('11.222.333/0001-81')).toBe(false);
    expect(isValidTaxId('12abc34501de35')).toBe(false);
    expect(isValidTaxId('12ABC34501DE3A')).toBe(false);
  });

  it('refuses a CNPJ with the wrong length, spaces, accents or nothing at all', () => {
    expect(isValidTaxId('1122233300018')).toBe(false);
    expect(isValidTaxId('112223330001810')).toBe(false);
    expect(isValidTaxId(' 11222333000181')).toBe(false);
    expect(isValidTaxId('12ÁBC34501DE35')).toBe(false);
    expect(isValidTaxId('')).toBe(false);
  });

  it('refuses a CNPJ made of zeros, which passes the check digit math', () => {
    expect(isValidTaxId('00000000000000')).toBe(false);
  });
});
