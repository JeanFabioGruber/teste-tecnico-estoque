import { describe, expect, it } from 'vitest';
import { buildProductInput, situationOf, toProductFormValues } from './products.helpers';

const VALUES = {
  sku: ' FRE-001 ',
  name: ' Pastilha de freio dianteira ',
  categoryId: 'c1',
  costPrice: '68,90',
  salePrice: '119.9',
  minStock: '10',
};

describe('products helpers', () => {
  it('builds the product with prices in centavos and the text without the spaces around it', () => {
    expect(buildProductInput(VALUES)).toEqual({
      sku: 'FRE-001',
      name: 'Pastilha de freio dianteira',
      categoryId: 'c1',
      costPriceCents: 6890,
      salePriceCents: 11990,
      minStock: 10,
    });
  });

  it('refuses a price that is not money and a minimum stock that is not a whole number', () => {
    expect(buildProductInput({ ...VALUES, costPrice: ',' })).toBeNull();
    expect(buildProductInput({ ...VALUES, minStock: '1.5' })).toBeNull();
    expect(buildProductInput({ ...VALUES, minStock: '-1' })).toBeNull();
    expect(buildProductInput({ ...VALUES, minStock: '' })).toBeNull();
  });

  it('fills the form with the saved product', () => {
    expect(
      toProductFormValues({
        id: 'p1',
        sku: 'FRE-001',
        name: 'Pastilha de freio dianteira',
        category: { id: 'c1', name: 'Freios' },
        costPriceCents: 6890,
        salePriceCents: 11990,
        minStock: 10,
        active: true,
        balance: 3,
        belowMinimum: true,
      }),
    ).toEqual({
      sku: 'FRE-001',
      name: 'Pastilha de freio dianteira',
      categoryId: 'c1',
      costPrice: '68,90',
      salePrice: '119,90',
      minStock: '10',
    });
  });

  it('names the situation of a product, giving the inactive one priority over low stock', () => {
    const product = {
      id: 'p1',
      sku: 'FRE-001',
      name: 'Pastilha de freio dianteira',
      category: { id: 'c1', name: 'Freios' },
      costPriceCents: 6890,
      salePriceCents: 11990,
      minStock: 10,
      active: true,
      balance: 3,
      belowMinimum: true,
    };

    expect(situationOf(product)).toEqual({ label: 'Abaixo do mínimo', tone: 'danger' });
    expect(situationOf({ ...product, belowMinimum: false })).toEqual({
      label: 'Normal',
      tone: null,
    });
    expect(situationOf({ ...product, active: false })).toEqual({ label: 'Inativo', tone: null });
  });
});
