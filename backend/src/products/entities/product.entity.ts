import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { CategoryEntity } from '../../categories/entities/category.entity';
import { PRODUCT_NAME_MAX_LENGTH, PRODUCT_SKU_MAX_LENGTH } from '../constants/products.constant';

@Entity({ name: 'products' })
export class ProductEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: PRODUCT_SKU_MAX_LENGTH })
  sku: string;

  @Column({ type: 'varchar', length: PRODUCT_NAME_MAX_LENGTH })
  name: string;

  @Column({ name: 'category_id', type: 'char', length: 36 })
  categoryId: string;

  @ManyToOne(() => CategoryEntity)
  @JoinColumn({ name: 'category_id' })
  category: CategoryEntity;

  @Column({ name: 'cost_price_cents', type: 'int', unsigned: true })
  costPriceCents: number;

  @Column({ name: 'sale_price_cents', type: 'int', unsigned: true })
  salePriceCents: number;

  @Column({ name: 'min_stock', type: 'int', unsigned: true })
  minStock: number;

  @Column({ type: 'boolean' })
  active: boolean;
}
