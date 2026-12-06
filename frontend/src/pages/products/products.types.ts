export interface ProductFormValues {
  sku: string;
  name: string;
  categoryId: string;
  costPrice: string;
  salePrice: string;
  minStock: string;
}

export interface ProductSituation {
  label: string;
  tone: 'danger' | null;
}
