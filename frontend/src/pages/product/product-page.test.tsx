import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Product, StockMovement } from '../../api/api.types';
import { listCategories } from '../../api/categories.api';
import { listEmployees } from '../../api/employees.api';
import { ApiError } from '../../api/http';
import { deleteProduct, getProduct, updateProduct } from '../../api/products.api';
import { createStockMovement, listStockMovements } from '../../api/stock-movements.api';
import { listSuppliers } from '../../api/suppliers.api';
import { ROUTES } from '../../routes';
import { ProductPage } from './product-page';

vi.mock('../../api/products.api', () => ({
  getProduct: vi.fn(),
  updateProduct: vi.fn(),
  deleteProduct: vi.fn(),
}));

vi.mock('../../api/stock-movements.api', () => ({
  listStockMovements: vi.fn(),
  createStockMovement: vi.fn(),
}));

vi.mock('../../api/suppliers.api', () => ({
  listSuppliers: vi.fn(),
}));

vi.mock('../../api/categories.api', () => ({
  listCategories: vi.fn(),
}));

vi.mock('../../api/employees.api', () => ({
  listEmployees: vi.fn(),
}));

const PRODUCT: Product = {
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

const ENTRY: StockMovement = {
  id: 'm1',
  productId: 'p1',
  type: 'IN',
  quantity: 10,
  occurredOn: '2026-11-28',
  responsible: { id: 'e1', name: 'Ana Souza' },
  reason: null,
  supplier: { id: 's1', name: 'Distribuidora Sul' },
};

const EXIT: StockMovement = {
  id: 'm2',
  productId: 'p1',
  type: 'OUT',
  quantity: 7,
  occurredOn: '2026-12-02',
  responsible: { id: 'e2', name: 'Bruno Lima' },
  reason: null,
  supplier: null,
};

function renderPage() {
  render(
    <MemoryRouter initialEntries={['/products/p1']}>
      <Routes>
        <Route path={ROUTES.product} element={<ProductPage />} />
        <Route path={ROUTES.products} element={<p>Lista de produtos</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

function movementForm() {
  return within(screen.getByRole('region', { name: 'Nova movimentação' }));
}

async function renderWithForm() {
  renderPage();
  await screen.findByRole('heading', { name: 'Pastilha de freio dianteira' });
  await movementForm().findByRole('option', { name: 'Bruno Lima' });
  await movementForm().findByRole('option', { name: 'Distribuidora Sul' });
}

async function confirmDelete() {
  fireEvent.click(await screen.findByRole('button', { name: 'Excluir' }));
  const dialog = within(
    screen.getByRole('dialog', { name: 'Excluir "Pastilha de freio dianteira"?' }),
  );
  fireEvent.click(dialog.getByRole('button', { name: 'Excluir' }));
  return dialog;
}

function fillMovement(label: string, value: string) {
  fireEvent.change(movementForm().getByLabelText(label), { target: { value } });
}

function chooseType(name: string) {
  fireEvent.click(movementForm().getByRole('radio', { name }));
}

describe('ProductPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(getProduct).mockResolvedValue(PRODUCT);
    vi.mocked(listStockMovements).mockResolvedValue({ items: [EXIT, ENTRY], total: 2 });
    vi.mocked(listSuppliers).mockResolvedValue({
      items: [{ id: 's1', name: 'Distribuidora Sul', taxId: null }],
      total: 1,
    });
    vi.mocked(listCategories).mockResolvedValue({ items: [PRODUCT.category], total: 1 });
    vi.mocked(listEmployees).mockResolvedValue({
      items: [ENTRY.responsible, EXIT.responsible],
      total: 2,
    });
  });

  it('shows the product, its balance under the minimum and the history', async () => {
    renderPage();

    expect(
      await screen.findByRole('heading', { name: 'Pastilha de freio dianteira' }),
    ).toBeTruthy();
    expect(screen.getByText('Abaixo do mínimo')).toBeTruthy();
    const figures = within(screen.getByRole('region', { name: 'Resumo' }));
    expect(figures.getByText('3')).toBeTruthy();
    expect(figures.getByText('R$ 119,90')).toBeTruthy();
    const history = within(screen.getByRole('region', { name: 'Movimentações' }));
    expect(await history.findByText('+10')).toBeTruthy();
    expect(history.getByText('28/11/2026')).toBeTruthy();
    expect(history.getByText('Distribuidora Sul')).toBeTruthy();
    expect(history.getByText('Ana Souza')).toBeTruthy();
    expect(history.getByText('-7')).toBeTruthy();
    expect(history.getByText('Bruno Lima')).toBeTruthy();
    expect(listStockMovements).toHaveBeenCalledWith('p1', {}, 0);
  });

  it('registers an exit and loads the balance and the history again', async () => {
    vi.mocked(createStockMovement).mockResolvedValue(EXIT);
    await renderWithForm();

    chooseType('Saída');
    fillMovement('Quantidade', '2');
    fillMovement('Data', '2026-12-06');
    fillMovement('Responsável', 'e2');
    fireEvent.click(movementForm().getByRole('button', { name: 'Registrar' }));

    await vi.waitFor(() => expect(getProduct).toHaveBeenCalledTimes(2));
    expect(createStockMovement).toHaveBeenCalledWith('p1', {
      type: 'OUT',
      quantity: 2,
      occurredOn: '2026-12-06',
      responsibleId: 'e2',
    });
    expect(listStockMovements).toHaveBeenCalledTimes(2);
  });

  it('says when the balance does not cover the exit', async () => {
    vi.mocked(createStockMovement).mockRejectedValue(new ApiError(422, 'not enough stock'));
    await renderWithForm();

    chooseType('Saída');
    fillMovement('Quantidade', '9');
    fillMovement('Responsável', 'e2');
    fireEvent.click(movementForm().getByRole('button', { name: 'Registrar' }));

    expect((await movementForm().findByRole('alert')).textContent).toBe('Saldo insuficiente');
  });

  it('asks for the supplier only on entries and for a reason only on adjustments', async () => {
    vi.mocked(createStockMovement).mockResolvedValue(ENTRY);
    await renderWithForm();

    expect(movementForm().getByRole('radio', { name: 'Entrada' })).toHaveProperty('checked', true);
    expect(movementForm().getByLabelText('Fornecedor')).toBeTruthy();
    expect(movementForm().queryByLabelText('Justificativa')).toBeNull();
    chooseType('Ajuste');
    expect(movementForm().queryByLabelText('Fornecedor')).toBeNull();

    fillMovement('Quantidade', '-1');
    fillMovement('Responsável', 'e1');
    fillMovement('Justificativa', 'Avaria');
    fireEvent.click(movementForm().getByRole('button', { name: 'Registrar' }));

    await vi.waitFor(() =>
      expect(createStockMovement).toHaveBeenCalledWith(
        'p1',
        expect.objectContaining({ type: 'ADJUSTMENT', quantity: -1, reason: 'Avaria' }),
      ),
    );
    expect(vi.mocked(createStockMovement).mock.calls[0][1]).not.toHaveProperty('supplierId');
  });

  it('sends the supplier of an entry', async () => {
    vi.mocked(createStockMovement).mockResolvedValue(ENTRY);
    await renderWithForm();

    fillMovement('Quantidade', '10');
    fillMovement('Responsável', 'e1');
    fillMovement('Fornecedor', 's1');
    fireEvent.click(movementForm().getByRole('button', { name: 'Registrar' }));

    await vi.waitFor(() =>
      expect(createStockMovement).toHaveBeenCalledWith(
        'p1',
        expect.objectContaining({
          type: 'IN',
          quantity: 10,
          responsibleId: 'e1',
          supplierId: 's1',
        }),
      ),
    );
  });

  it('filters the history by period', async () => {
    renderPage();
    const history = within(await screen.findByRole('region', { name: 'Movimentações' }));

    fireEvent.change(history.getByLabelText('De'), { target: { value: '2026-12-01' } });
    fireEvent.change(history.getByLabelText('Até'), { target: { value: '2026-12-05' } });

    await vi.waitFor(() =>
      expect(listStockMovements).toHaveBeenLastCalledWith(
        'p1',
        { from: '2026-12-01', to: '2026-12-05' },
        0,
      ),
    );
  });

  it('deactivates the product keeping everything else as it is', async () => {
    vi.mocked(updateProduct).mockResolvedValue({ ...PRODUCT, active: false });
    renderPage();

    fireEvent.click(await screen.findByRole('button', { name: 'Inativar' }));

    await vi.waitFor(() =>
      expect(updateProduct).toHaveBeenCalledWith('p1', {
        sku: 'FRE-001',
        name: 'Pastilha de freio dianteira',
        categoryId: 'c1',
        costPriceCents: 6890,
        salePriceCents: 11990,
        minStock: 10,
        active: false,
      }),
    );
  });

  it('edits the product and keeps it active', async () => {
    vi.mocked(updateProduct).mockResolvedValue({ ...PRODUCT, salePriceCents: 12990 });
    renderPage();

    fireEvent.click(await screen.findByRole('button', { name: 'Editar' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Editar produto' }));
    await dialog.findByRole('option', { name: 'Freios' });
    fireEvent.change(dialog.getByLabelText('Preço de venda'), { target: { value: '129,90' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Salvar' }));

    await vi.waitFor(() =>
      expect(updateProduct).toHaveBeenCalledWith(
        'p1',
        expect.objectContaining({ salePriceCents: 12990, active: true }),
      ),
    );
  });

  it('refuses to delete a product with movements and says to deactivate it', async () => {
    vi.mocked(deleteProduct).mockRejectedValue(new ApiError(422, 'has stock movements'));
    renderPage();

    const dialog = await confirmDelete();

    expect((await dialog.findByRole('alert')).textContent).toBe(
      'Produto com movimentações. Inative em vez de excluir.',
    );
  });

  it('deletes a product without movements and goes back to the list', async () => {
    vi.mocked(deleteProduct).mockResolvedValue();
    renderPage();

    await confirmDelete();

    expect(await screen.findByText('Lista de produtos')).toBeTruthy();
    expect(deleteProduct).toHaveBeenCalledWith('p1');
  });
});
