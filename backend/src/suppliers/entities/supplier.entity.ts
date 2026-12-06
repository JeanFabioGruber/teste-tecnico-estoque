import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { SUPPLIER_NAME_MAX_LENGTH, TAX_ID_LENGTH } from '../constants/suppliers.constant';

@Entity({ name: 'suppliers' })
export class SupplierEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: SUPPLIER_NAME_MAX_LENGTH })
  name: string;

  @Column({ name: 'tax_id', type: 'char', length: TAX_ID_LENGTH, nullable: true })
  taxId: string | null;
}
