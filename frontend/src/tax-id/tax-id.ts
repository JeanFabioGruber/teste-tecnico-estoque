// The API takes the 14 characters of the CNPJ without the mask, letters in uppercase.
export function normalizeTaxId(text: string): string {
  return text.replace(/[\s./-]/g, '').toUpperCase();
}

export function formatTaxId(taxId: string): string {
  return `${taxId.slice(0, 2)}.${taxId.slice(2, 5)}.${taxId.slice(5, 8)}/${taxId.slice(8, 12)}-${taxId.slice(12)}`;
}
