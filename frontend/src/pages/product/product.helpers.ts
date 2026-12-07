import type { Product, ProductUpdate } from '../../api/api.types';

export function buildProductUpdate(product: Product, active: boolean): ProductUpdate {
  return {
    sku: product.sku,
    name: product.name,
    categoryId: product.category.id,
    costPriceCents: product.costPriceCents,
    salePriceCents: product.salePriceCents,
    minStock: product.minStock,
    active,
  };
}
