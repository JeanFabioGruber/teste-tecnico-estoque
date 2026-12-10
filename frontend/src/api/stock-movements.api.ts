import { PAGE_SIZE } from './api.constants';
import type { MonthlyTotals, Page, Period, StockMovement, StockMovementInput } from './api.types';
import { request } from './http';

export function listStockMovements(
  productId: string,
  period: Period,
  offset: number,
): Promise<Page<StockMovement>> {
  const query = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) });
  if (period.from) query.set('from', period.from);
  if (period.to) query.set('to', period.to);
  return request(`/products/${encodeURIComponent(productId)}/movements?${query}`);
}

export function createStockMovement(
  productId: string,
  input: StockMovementInput,
): Promise<StockMovement> {
  return request(`/products/${encodeURIComponent(productId)}/movements`, {
    method: 'POST',
    body: input,
  });
}

export function listMonthlyTotals(): Promise<MonthlyTotals[]> {
  return request('/stock-movements/monthly');
}
