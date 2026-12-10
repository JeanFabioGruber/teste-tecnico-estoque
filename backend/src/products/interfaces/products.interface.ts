export interface ProductCategory {
  id: string;
  name: string;
}

export interface ProductResponse {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  costPriceCents: number;
  salePriceCents: number;
  minStock: number;
  active: boolean;
  balance: number;
  belowMinimum: boolean;
}

export interface StockValueResponse {
  totalCostCents: number;
}
