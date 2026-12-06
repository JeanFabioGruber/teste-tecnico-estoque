import { ProductEntity } from '../entities/product.entity';
import { isBelowMinimum } from '../helpers/products.helper';
import { ProductResponse } from '../interfaces/products.interface';

export class ProductsMapper {
  static mapOne(product: ProductEntity, balance: number): ProductResponse {
    return {
      id: product.id,
      sku: product.sku,
      name: product.name,
      category: { id: product.category.id, name: product.category.name },
      costPriceCents: product.costPriceCents,
      salePriceCents: product.salePriceCents,
      minStock: product.minStock,
      active: product.active,
      balance,
      belowMinimum: isBelowMinimum(balance, product.minStock),
    };
  }

  static mapMany(products: ProductEntity[], balances: Map<string, number>): ProductResponse[] {
    return products.map((product) => ProductsMapper.mapOne(product, balances.get(product.id) ?? 0));
  }
}
