import { buildProductsCsv } from '../../../../src/products/helpers/products-csv.helper';
import { ProductResponse } from '../../../../src/products/interfaces/products.interface';

function buildProduct(overrides: Partial<ProductResponse> = {}): ProductResponse {
  return {
    id: '6f0c1d2e-3a4b-4c5d-8e9f-0a1b2c3d4e5f',
    sku: 'FRE-001',
    name: 'Pastilha de freio dianteira',
    category: { id: '0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d', name: 'Freios' },
    costPriceCents: 6890,
    salePriceCents: 11905,
    minStock: 10,
    active: true,
    balance: 8,
    belowMinimum: true,
    ...overrides,
  };
}

function linesOf(csv: string): string[] {
  return csv.split('\r\n');
}

describe('buildProductsCsv', () => {
  it('writes a header and one line for each product, with the prices in reais', () => {
    const csv = buildProductsCsv([buildProduct()]);

    expect(linesOf(csv)).toEqual([
      '\uFEFFSKU;Nome;Categoria;Preço de custo;Preço de venda;Estoque mínimo;Saldo;Abaixo do mínimo;Ativo',
      'FRE-001;Pastilha de freio dianteira;Freios;68,90;119,05;10;8;Sim;Sim',
      '',
    ]);
  });

  it('quotes a text that has the separator, quotes or a line break', () => {
    const csv = buildProductsCsv([buildProduct({ name: 'Filtro 3/8"; rosca\nfina' })]);

    expect(csv).toContain('FRE-001;"Filtro 3/8""; rosca\nfina";Freios');
  });

  it('keeps a spreadsheet from running a text as a formula', () => {
    const csv = buildProductsCsv([buildProduct({ sku: '=1+1', name: '@soma' })]);

    expect(linesOf(csv)[1].startsWith("'=1+1;'@soma;")).toBe(true);
  });
});
