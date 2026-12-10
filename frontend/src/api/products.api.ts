import { PAGE_SIZE } from './api.constants';
import type { Page, Product, ProductInput, ProductUpdate, StockValue } from './api.types';
import { request, requestWithoutContent } from './http';

export function listProducts(offset: number): Promise<Page<Product>> {
  return request(`/products?limit=${PAGE_SIZE}&offset=${offset}`);
}

export function getStockValue(): Promise<StockValue> {
  return request('/products/stock-value');
}

export function getProduct(id: string): Promise<Product> {
  return request(`/products/${encodeURIComponent(id)}`);
}

export function createProduct(input: ProductInput): Promise<Product> {
  return request('/products', { method: 'POST', body: input });
}

export function updateProduct(id: string, input: ProductUpdate): Promise<Product> {
  return request(`/products/${encodeURIComponent(id)}`, { method: 'PUT', body: input });
}

export function deleteProduct(id: string): Promise<void> {
  return requestWithoutContent(`/products/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
