import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from '../../api/categories.api';
import { ApiError } from '../../api/http';
import { CategoriesPage } from './categories-page';

vi.mock('../../api/categories.api', () => ({
  listCategories: vi.fn(),
  createCategory: vi.fn(),
  updateCategory: vi.fn(),
  deleteCategory: vi.fn(),
}));

const BRAKES = { id: 'c1', name: 'Freios' };
const FILTERS = { id: 'c2', name: 'Filtros' };

async function openDialog(button: string, title: string) {
  fireEvent.click(await screen.findByRole('button', { name: button }));
  return within(screen.getByRole('dialog', { name: title }));
}

async function confirmDelete() {
  const dialog = await openDialog('Excluir Freios', 'Excluir "Freios"?');
  fireEvent.click(dialog.getByRole('button', { name: 'Excluir' }));
  return dialog;
}

describe('CategoriesPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(listCategories).mockResolvedValue({ items: [FILTERS, BRAKES], total: 2 });
  });

  it('lists the categories', async () => {
    render(<CategoriesPage />);

    expect(await screen.findByText('Freios')).toBeTruthy();
    expect(screen.getByText('Filtros')).toBeTruthy();
    expect(screen.getByText('2 categorias')).toBeTruthy();
  });

  it('says when there is no category yet', async () => {
    vi.mocked(listCategories).mockResolvedValue({ items: [], total: 0 });

    render(<CategoriesPage />);

    expect(await screen.findByText('Nenhuma categoria')).toBeTruthy();
  });

  it('adds a category in a dialog and loads the list again', async () => {
    vi.mocked(createCategory).mockResolvedValue({ id: 'c3', name: 'Motor' });
    render(<CategoriesPage />);

    const dialog = await openDialog('Nova categoria', 'Nova categoria');
    fireEvent.change(dialog.getByLabelText('Nome'), { target: { value: ' Motor ' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Criar' }));

    await vi.waitFor(() => expect(listCategories).toHaveBeenCalledTimes(2));
    expect(createCategory).toHaveBeenCalledWith({ name: 'Motor' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('says when the category already exists', async () => {
    vi.mocked(createCategory).mockRejectedValue(new ApiError(409, 'already exists'));
    render(<CategoriesPage />);

    const dialog = await openDialog('Nova categoria', 'Nova categoria');
    fireEvent.change(dialog.getByLabelText('Nome'), { target: { value: 'freios' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Criar' }));

    expect((await dialog.findByRole('alert')).textContent).toBe('Categoria já existe');
  });

  it('renames a category in a dialog', async () => {
    vi.mocked(updateCategory).mockResolvedValue({ id: 'c1', name: 'Freios e discos' });
    render(<CategoriesPage />);

    const dialog = await openDialog('Editar Freios', 'Editar categoria');
    expect(dialog.getByLabelText('Nome')).toHaveProperty('value', 'Freios');
    fireEvent.change(dialog.getByLabelText('Nome'), { target: { value: 'Freios e discos' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Salvar' }));

    await vi.waitFor(() =>
      expect(updateCategory).toHaveBeenCalledWith('c1', { name: 'Freios e discos' }),
    );
    await vi.waitFor(() => expect(listCategories).toHaveBeenCalledTimes(2));
  });

  it('refuses to delete a category that still has products', async () => {
    vi.mocked(deleteCategory).mockRejectedValue(new ApiError(422, 'has products'));
    render(<CategoriesPage />);

    const dialog = await confirmDelete();

    expect((await dialog.findByRole('alert')).textContent).toBe('Categoria com produtos');
  });

  it('goes back a page after deleting the only category of the last page', async () => {
    const firstPage = ['Elétrica', 'Filtros', 'Freios', 'Motor', 'Suspensão'].map(
      (name, index) => ({
        id: `c${index + 1}`,
        name,
      }),
    );
    vi.mocked(listCategories).mockImplementation(async (offset) =>
      offset === 0
        ? { items: firstPage, total: 6 }
        : { items: [{ id: 'c6', name: 'Transmissão' }], total: 6 },
    );
    vi.mocked(deleteCategory).mockResolvedValue();
    render(<CategoriesPage />);

    fireEvent.click(await screen.findByRole('button', { name: 'Próxima' }));
    const dialog = await openDialog('Excluir Transmissão', 'Excluir "Transmissão"?');
    fireEvent.click(dialog.getByRole('button', { name: 'Excluir' }));

    expect(await screen.findByText('Elétrica')).toBeTruthy();
    expect(listCategories).toHaveBeenLastCalledWith(0);
  });

  it('deletes a category and loads the list again', async () => {
    vi.mocked(deleteCategory).mockResolvedValue();
    render(<CategoriesPage />);

    await confirmDelete();

    await vi.waitFor(() => expect(listCategories).toHaveBeenCalledTimes(2));
    expect(deleteCategory).toHaveBeenCalledWith('c1');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
