export const ROUTES = {
  products: '/products',
  product: '/products/:productId',
  categories: '/categories',
  suppliers: '/suppliers',
  employees: '/employees',
  reports: '/reports',
};

export function productPath(productId: string): string {
  return `/products/${encodeURIComponent(productId)}`;
}
