import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { CATEGORY_NAME_MAX_LENGTH } from '../constants/categories.constant';

@Entity({ name: 'categories' })
export class CategoryEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: CATEGORY_NAME_MAX_LENGTH })
  name: string;
}
