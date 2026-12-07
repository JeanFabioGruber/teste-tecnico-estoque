import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createEmployee,
  deleteEmployee,
  listEmployees,
  updateEmployee,
} from '../../api/employees.api';
import { ApiError } from '../../api/http';
import { EmployeesPage } from './employees-page';

vi.mock('../../api/employees.api', () => ({
  listEmployees: vi.fn(),
  createEmployee: vi.fn(),
  updateEmployee: vi.fn(),
  deleteEmployee: vi.fn(),
}));

const ANA = { id: 'e1', name: 'Ana Souza' };
const BRUNO = { id: 'e2', name: 'Bruno Lima' };

async function openDialog(button: string, title: string) {
  fireEvent.click(await screen.findByRole('button', { name: button }));
  return within(screen.getByRole('dialog', { name: title }));
}

describe('EmployeesPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(listEmployees).mockResolvedValue({ items: [ANA, BRUNO], total: 2 });
  });

  it('lists the people who can be responsible for a movement', async () => {
    render(<EmployeesPage />);

    expect(await screen.findByText('Ana Souza')).toBeTruthy();
    expect(screen.getByText('Bruno Lima')).toBeTruthy();
    expect(screen.getByText('2 responsáveis')).toBeTruthy();
  });

  it('says when there is no one yet', async () => {
    vi.mocked(listEmployees).mockResolvedValue({ items: [], total: 0 });

    render(<EmployeesPage />);

    expect(await screen.findByText('Nenhum responsável')).toBeTruthy();
  });

  it('adds a responsible in a dialog and loads the list again', async () => {
    vi.mocked(createEmployee).mockResolvedValue({ id: 'e3', name: 'Carla Mendes' });
    render(<EmployeesPage />);

    const dialog = await openDialog('Novo responsável', 'Novo responsável');
    fireEvent.change(dialog.getByLabelText('Nome'), { target: { value: ' Carla Mendes ' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Criar' }));

    await vi.waitFor(() => expect(listEmployees).toHaveBeenCalledTimes(2));
    expect(createEmployee).toHaveBeenCalledWith({ name: 'Carla Mendes' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('says when the name is already registered', async () => {
    vi.mocked(createEmployee).mockRejectedValue(new ApiError(409, 'already exists'));
    render(<EmployeesPage />);

    const dialog = await openDialog('Novo responsável', 'Novo responsável');
    fireEvent.change(dialog.getByLabelText('Nome'), { target: { value: 'ana souza' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Criar' }));

    expect((await dialog.findByRole('alert')).textContent).toBe('Responsável já cadastrado');
  });

  it('renames a responsible in a dialog', async () => {
    vi.mocked(updateEmployee).mockResolvedValue({ id: 'e1', name: 'Ana Souza Lima' });
    render(<EmployeesPage />);

    const dialog = await openDialog('Editar Ana Souza', 'Editar responsável');
    expect(dialog.getByLabelText('Nome')).toHaveProperty('value', 'Ana Souza');
    fireEvent.change(dialog.getByLabelText('Nome'), { target: { value: 'Ana Souza Lima' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Salvar' }));

    await vi.waitFor(() =>
      expect(updateEmployee).toHaveBeenCalledWith('e1', { name: 'Ana Souza Lima' }),
    );
    await vi.waitFor(() => expect(listEmployees).toHaveBeenCalledTimes(2));
  });

  it('refuses to delete someone responsible for movements', async () => {
    vi.mocked(deleteEmployee).mockRejectedValue(new ApiError(422, 'has stock movements'));
    render(<EmployeesPage />);

    const dialog = await openDialog('Excluir Ana Souza', 'Excluir "Ana Souza"?');
    fireEvent.click(dialog.getByRole('button', { name: 'Excluir' }));

    expect((await dialog.findByRole('alert')).textContent).toBe('Responsável com movimentações');
  });
});
