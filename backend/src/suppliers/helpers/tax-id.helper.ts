import {
  TAX_ID_ALL_ZEROS,
  TAX_ID_FIRST_WEIGHTS,
  TAX_ID_PATTERN,
  TAX_ID_SECOND_WEIGHTS,
} from '../constants/suppliers.constant';

// Each character weighs its char code minus 48: digits keep their value, A is 17 and Z is 42.
export function isValidTaxId(taxId: string): boolean {
  if (!TAX_ID_PATTERN.test(taxId) || taxId === TAX_ID_ALL_ZEROS) {
    return false;
  }
  const values = Array.from(taxId, (char) => char.charCodeAt(0) - 48);
  return (
    checkDigit(values, TAX_ID_FIRST_WEIGHTS) === values[12] &&
    checkDigit(values, TAX_ID_SECOND_WEIGHTS) === values[13]
  );
}

function checkDigit(values: number[], weights: number[]): number {
  let sum = 0;
  for (let index = 0; index < weights.length; index++) {
    sum += values[index] * weights[index];
  }
  const remainder = sum % 11;
  return remainder < 2 ? 0 : 11 - remainder;
}
