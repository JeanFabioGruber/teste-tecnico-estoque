import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { listMonthlyTotals } from '../../api/stock-movements.api';
import { ReportsPage } from './reports-page';

vi.mock('../../api/stock-movements.api', () => ({
  listMonthlyTotals: vi.fn(),
}));

describe('ReportsPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('draws the entries and exits of each month and lists them in a table', async () => {
    vi.mocked(listMonthlyTotals).mockResolvedValue([
      { month: '2026-11', entries: 374, exits: 191 },
      { month: '2026-12', entries: 0, exits: 52 },
    ]);

    render(<ReportsPage />);

    const chart = await screen.findByRole('img', {
      name: 'Entradas e saídas por mês, em unidades',
    });
    expect(within(chart).getByText('Entradas em nov/2026: 374')).toBeTruthy();
    expect(within(chart).getByText('Saídas em dez/2026: 52')).toBeTruthy();
    const row = within(screen.getByRole('row', { name: /nov\/2026/ }));
    expect(row.getByText('374')).toBeTruthy();
    expect(row.getByText('191')).toBeTruthy();
  });

  it('says when nothing entered or left the stock yet', async () => {
    vi.mocked(listMonthlyTotals).mockResolvedValue([]);

    render(<ReportsPage />);

    expect(await screen.findByText('Nenhuma entrada ou saída')).toBeTruthy();
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('shows a problem when the totals do not load and tries again', async () => {
    vi.mocked(listMonthlyTotals)
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce([{ month: '2026-11', entries: 374, exits: 191 }]);
    render(<ReportsPage />);

    fireEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByRole('row', { name: /nov\/2026/ })).toBeTruthy();
  });
});
