import { ProductEntity } from '../entities/product.entity';
import { ProductResponse } from '../interfaces/products.interface';

export class ProductsMapper {
  static mapOne(product: ProductEntity): ProductResponse {
    return {
      id: product.id,
      sku: product.sku,
      name: product.name,
      category: { id: product.category.id, name: product.category.name },
      costPriceCents: product.costPriceCents,
      salePriceCents: product.salePriceCents,
      minStock: product.minStock,
      active: product.active,
    };
  }

  static mapMany(products: ProductEntity[]): ProductResponse[] {
    return products.map((product) => ProductsMapper.mapOne(product));
  }
}
