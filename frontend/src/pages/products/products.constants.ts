import type { ProductFormValues } from './products.types';

export const PRODUCT_SKU_MAX_LENGTH = 40;
export const PRODUCT_NAME_MAX_LENGTH = 150;
export const MIN_STOCK_MAX = 4294967295; // INT UNSIGNED, the min_stock column of the API
export const WHOLE_NUMBER_PATTERN = /^\d+$/;
export const PRODUCT_TABLE_COLUMNS = 5;

export const EMPTY_PRODUCT_FORM: ProductFormValues = {
  sku: '',
  name: '',
  categoryId: '',
  costPrice: '',
  salePrice: '',
  minStock: '',
};

export const SITUATION_LABELS = {
  inactive: 'Inativo',
  belowMinimum: 'Abaixo do mínimo',
  normal: 'Normal',
};
