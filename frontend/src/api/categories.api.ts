import { PAGE_SIZE } from './api.constants';
import type { Category, CategoryInput, Page } from './api.types';
import { request, requestWithoutContent } from './http';

export function listCategories(offset: number, limit = PAGE_SIZE): Promise<Page<Category>> {
  return request(`/categories?limit=${limit}&offset=${offset}`);
}

export function createCategory(input: CategoryInput): Promise<Category> {
  return request('/categories', { method: 'POST', body: input });
}

export function updateCategory(id: string, input: CategoryInput): Promise<Category> {
  return request(`/categories/${encodeURIComponent(id)}`, { method: 'PUT', body: input });
}

export function deleteCategory(id: string): Promise<void> {
  return requestWithoutContent(`/categories/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
