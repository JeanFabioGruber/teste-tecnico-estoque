import type { Product, ProductInput } from '../../api/api.types';
import { parseMoney, toMoneyText } from '../../money/money';
import { MIN_STOCK_MAX, SITUATION_LABELS, WHOLE_NUMBER_PATTERN } from './products.constants';
import type { ProductFormValues, ProductSituation } from './products.types';

export function buildProductInput(values: ProductFormValues): ProductInput | null {
  const costPriceCents = parseMoney(values.costPrice);
  const salePriceCents = parseMoney(values.salePrice);
  const minStock = WHOLE_NUMBER_PATTERN.test(values.minStock) ? Number(values.minStock) : null;
  if (
    costPriceCents === null ||
    salePriceCents === null ||
    minStock === null ||
    minStock > MIN_STOCK_MAX
  ) {
    return null;
  }
  return {
    sku: values.sku.trim(),
    name: values.name.trim(),
    categoryId: values.categoryId,
    costPriceCents,
    salePriceCents,
    minStock,
  };
}

export function toProductFormValues(product: Product): ProductFormValues {
  return {
    sku: product.sku,
    name: product.name,
    categoryId: product.category.id,
    costPrice: toMoneyText(product.costPriceCents),
    salePrice: toMoneyText(product.salePriceCents),
    minStock: String(product.minStock),
  };
}

// An inactive product is out of the shop, so its stock no longer calls for attention.
export function situationOf(product: Product): ProductSituation {
  if (!product.active) return { label: SITUATION_LABELS.inactive, tone: null };
  if (product.belowMinimum) return { label: SITUATION_LABELS.belowMinimum, tone: 'danger' };
  return { label: SITUATION_LABELS.normal, tone: null };
}
