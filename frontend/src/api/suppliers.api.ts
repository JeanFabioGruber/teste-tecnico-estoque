import { PAGE_SIZE } from './api.constants';
import type { Page, Supplier, SupplierInput } from './api.types';
import { request, requestWithoutContent } from './http';

export function listSuppliers(offset: number, limit = PAGE_SIZE): Promise<Page<Supplier>> {
  return request(`/suppliers?limit=${limit}&offset=${offset}`);
}

export function createSupplier(input: SupplierInput): Promise<Supplier> {
  return request('/suppliers', { method: 'POST', body: input });
}

export function updateSupplier(id: string, input: SupplierInput): Promise<Supplier> {
  return request(`/suppliers/${encodeURIComponent(id)}`, { method: 'PUT', body: input });
}

export function deleteSupplier(id: string): Promise<void> {
  return requestWithoutContent(`/suppliers/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
