import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Product } from '../../api/api.types';
import { listCategories } from '../../api/categories.api';
import { ApiError } from '../../api/http';
import { createProduct, getStockValue, listProducts } from '../../api/products.api';
import { ProductsPage } from './products-page';

vi.mock('../../api/products.api', () => ({
  listProducts: vi.fn(),
  getStockValue: vi.fn(),
  createProduct: vi.fn(),
}));

vi.mock('../../api/categories.api', () => ({
  listCategories: vi.fn(),
}));

const BRAKES = { id: 'c1', name: 'Freios' };

function buildProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'p1',
    sku: 'FRE-001',
    name: 'Pastilha de freio dianteira',
    category: BRAKES,
    costPriceCents: 6890,
    salePriceCents: 11990,
    minStock: 10,
    active: true,
    balance: 20,
    belowMinimum: false,
    ...overrides,
  };
}

function renderPage() {
  render(
    <MemoryRouter>
      <ProductsPage />
    </MemoryRouter>,
  );
}

function rowOf(name: string) {
  return within(screen.getByRole('row', { name: new RegExp(name) }));
}

async function openNewProduct() {
  fireEvent.click(await screen.findByRole('button', { name: 'Novo produto' }));
  const dialog = within(await screen.findByRole('dialog', { name: 'Novo produto' }));
  await dialog.findByRole('option', { name: 'Freios' });
  return dialog;
}

function fillProduct(dialog: ReturnType<typeof within>) {
  const values: [string, string][] = [
    ['SKU', 'FRE-001'],
    ['Nome', 'Pastilha de freio dianteira'],
    ['Categoria', 'c1'],
    ['Preço de custo', '68,90'],
    ['Preço de venda', '119,90'],
    ['Estoque mínimo', '10'],
  ];
  for (const [label, value] of values) {
    fireEvent.change(dialog.getByLabelText(label), { target: { value } });
  }
}

describe('ProductsPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(listCategories).mockResolvedValue({ items: [BRAKES], total: 1 });
    vi.mocked(getStockValue).mockResolvedValue({ totalCostCents: 0 });
  });

  it('shows the value of the stock at cost price', async () => {
    vi.mocked(listProducts).mockResolvedValue({ items: [buildProduct()], total: 1 });
    vi.mocked(getStockValue).mockResolvedValue({ totalCostCents: 1378050 });

    renderPage();

    expect(await screen.findByText('R$ 13.780,50')).toBeTruthy();
  });

  it('lists the products even when the value of the stock does not load', async () => {
    vi.mocked(listProducts).mockResolvedValue({ items: [buildProduct()], total: 1 });
    vi.mocked(getStockValue).mockRejectedValue(new TypeError('Failed to fetch'));

    renderPage();

    expect(await screen.findByRole('link', { name: 'Pastilha de freio dianteira' })).toBeTruthy();
    expect(screen.queryByText(/Valor em estoque/)).toBeNull();
  });

  it('lists the products with their stock and the situation of each one', async () => {
    vi.mocked(listProducts).mockResolvedValue({
      items: [
        buildProduct({ id: 'p1', balance: 3, belowMinimum: true }),
        buildProduct({
          id: 'p2',
          sku: 'FIL-001',
          name: 'Filtro de óleo',
          balance: 25,
          minStock: 20,
        }),
        buildProduct({ id: 'p3', sku: 'MOT-002', name: 'Correia dentada', active: false }),
      ],
      total: 3,
    });

    renderPage();

    const link = await screen.findByRole('link', { name: 'Pastilha de freio dianteira' });
    expect(link.getAttribute('href')).toBe('/products/p1');
    expect(rowOf('Pastilha de freio dianteira').getByText('Abaixo do mínimo')).toBeTruthy();
    expect(rowOf('Pastilha de freio dianteira').getByText('3')).toBeTruthy();
    expect(rowOf('Filtro de óleo').getByText('Normal')).toBeTruthy();
    expect(rowOf('Filtro de óleo').getByText('mín. 20')).toBeTruthy();
    expect(rowOf('Correia dentada').getByText('Inativo')).toBeTruthy();
    expect(screen.getByText('3 produtos')).toBeTruthy();
    expect(listProducts).toHaveBeenCalledWith(0);
  });

  it('says when there is no product yet', async () => {
    vi.mocked(listProducts).mockResolvedValue({ items: [], total: 0 });

    renderPage();

    expect(await screen.findByText('Nenhum produto')).toBeTruthy();
  });

  it('adds a product with the prices in centavos and shows it in the list', async () => {
    vi.mocked(listProducts)
      .mockResolvedValueOnce({ items: [], total: 0 })
      .mockResolvedValueOnce({
        items: [buildProduct({ balance: 0, belowMinimum: true })],
        total: 1,
      });
    vi.mocked(createProduct).mockResolvedValue(buildProduct());
    renderPage();
    await screen.findByText('Nenhum produto');

    const dialog = await openNewProduct();
    fillProduct(dialog);
    fireEvent.click(dialog.getByRole('button', { name: 'Criar' }));

    expect(await screen.findByRole('link', { name: 'Pastilha de freio dianteira' })).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(createProduct).toHaveBeenCalledWith({
      sku: 'FRE-001',
      name: 'Pastilha de freio dianteira',
      categoryId: 'c1',
      costPriceCents: 6890,
      salePriceCents: 11990,
      minStock: 10,
    });
  });

  it('says when the SKU is already in use', async () => {
    vi.mocked(listProducts).mockResolvedValue({ items: [], total: 0 });
    vi.mocked(createProduct).mockRejectedValue(new ApiError(409, 'SKU FRE-001 is already in use'));
    renderPage();

    const dialog = await openNewProduct();
    fillProduct(dialog);
    fireEvent.click(dialog.getByRole('button', { name: 'Criar' }));

    expect((await dialog.findByRole('alert')).textContent).toBe('SKU já cadastrado');
  });

  it('shows a problem when the list does not load and tries again', async () => {
    vi.mocked(listProducts)
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce({ items: [buildProduct()], total: 1 });
    renderPage();

    fireEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByRole('link', { name: 'Pastilha de freio dianteira' })).toBeTruthy();
  });

  it('goes to the next page of products', async () => {
    vi.mocked(listProducts).mockResolvedValue({ items: [buildProduct()], total: 120 });
    renderPage();

    fireEvent.click(await screen.findByRole('button', { name: 'Próxima' }));

    expect(await screen.findByText('6 a 10 de 120')).toBeTruthy();
    expect(listProducts).toHaveBeenLastCalledWith(5);
  });

  it('offers the products as a CSV file', async () => {
    vi.mocked(listProducts).mockResolvedValue({ items: [buildProduct()], total: 1 });

    renderPage();

    const link = await screen.findByRole('link', { name: 'Exportar CSV' });
    expect(link.getAttribute('href')).toBe('/api/exports/products.csv');
    expect(link.hasAttribute('download')).toBe(true);
  });
});
