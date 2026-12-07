import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../api/http';
import {
  createSupplier,
  deleteSupplier,
  listSuppliers,
  updateSupplier,
} from '../../api/suppliers.api';
import { SuppliersPage } from './suppliers-page';

vi.mock('../../api/suppliers.api', () => ({
  listSuppliers: vi.fn(),
  createSupplier: vi.fn(),
  updateSupplier: vi.fn(),
  deleteSupplier: vi.fn(),
}));

const SOUTH = { id: 's1', name: 'Distribuidora Sul', taxId: '11222333000181' };
const WORKSHOP = { id: 's2', name: 'Oficina do Bairro', taxId: null };

async function openDialog(button: string, title: string) {
  fireEvent.click(await screen.findByRole('button', { name: button }));
  return within(screen.getByRole('dialog', { name: title }));
}

function fill(dialog: ReturnType<typeof within>, name: string, taxId: string) {
  fireEvent.change(dialog.getByLabelText('Nome'), { target: { value: name } });
  fireEvent.change(dialog.getByLabelText('CNPJ'), { target: { value: taxId } });
}

describe('SuppliersPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(listSuppliers).mockResolvedValue({ items: [SOUTH, WORKSHOP], total: 2 });
  });

  it('lists the suppliers with the CNPJ shown with its mask', async () => {
    render(<SuppliersPage />);

    const south = within(await screen.findByRole('row', { name: /Distribuidora Sul/ }));
    expect(south.getByText('11.222.333/0001-81')).toBeTruthy();
    expect(screen.getByText('Oficina do Bairro')).toBeTruthy();
    expect(screen.getByText('2 fornecedores')).toBeTruthy();
  });

  it('adds a supplier in a dialog with the CNPJ typed with its mask', async () => {
    vi.mocked(createSupplier).mockResolvedValue(SOUTH);
    render(<SuppliersPage />);

    const dialog = await openDialog('Novo fornecedor', 'Novo fornecedor');
    fill(dialog, 'Distribuidora Sul', '11.222.333/0001-81');
    fireEvent.click(dialog.getByRole('button', { name: 'Criar' }));

    await vi.waitFor(() => expect(listSuppliers).toHaveBeenCalledTimes(2));
    expect(createSupplier).toHaveBeenCalledWith({
      name: 'Distribuidora Sul',
      taxId: '11222333000181',
    });
  });

  it('says when the CNPJ is not valid or already belongs to another supplier', async () => {
    vi.mocked(createSupplier)
      .mockRejectedValueOnce(new ApiError(400, 'taxId must be a valid CNPJ'))
      .mockRejectedValueOnce(new ApiError(409, 'already in use'));
    render(<SuppliersPage />);
    const dialog = await openDialog('Novo fornecedor', 'Novo fornecedor');
    fill(dialog, 'Peças Planalto', '11.222.333/0001-80');

    fireEvent.click(dialog.getByRole('button', { name: 'Criar' }));
    expect((await dialog.findByRole('alert')).textContent).toBe('CNPJ inválido');

    fireEvent.click(dialog.getByRole('button', { name: 'Criar' }));
    await vi.waitFor(() =>
      expect(dialog.getByRole('alert').textContent).toBe('CNPJ já cadastrado'),
    );
  });

  it('edits a supplier in a dialog', async () => {
    vi.mocked(updateSupplier).mockResolvedValue({ ...WORKSHOP, name: 'Oficina Central' });
    render(<SuppliersPage />);

    const dialog = await openDialog('Editar Oficina do Bairro', 'Editar fornecedor');
    fireEvent.change(dialog.getByLabelText('Nome'), { target: { value: 'Oficina Central' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Salvar' }));

    await vi.waitFor(() =>
      expect(updateSupplier).toHaveBeenCalledWith('s2', { name: 'Oficina Central' }),
    );
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('refuses to delete a supplier with movements', async () => {
    vi.mocked(deleteSupplier).mockRejectedValue(new ApiError(422, 'has stock movements'));
    render(<SuppliersPage />);

    const dialog = await openDialog('Excluir Distribuidora Sul', 'Excluir "Distribuidora Sul"?');
    fireEvent.click(dialog.getByRole('button', { name: 'Excluir' }));

    expect((await dialog.findByRole('alert')).textContent).toBe('Fornecedor com movimentações');
  });
});
