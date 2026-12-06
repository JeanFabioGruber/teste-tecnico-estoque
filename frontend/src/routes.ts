export const ROUTES = {
  products: '/products',
  product: '/products/:productId',
};

export function productPath(productId: string): string {
  return `/products/${encodeURIComponent(productId)}`;
}
