import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { EmployeeEntity } from '../../employees/entities/employee.entity';
import { SupplierEntity } from '../../suppliers/entities/supplier.entity';
import { REASON_MAX_LENGTH } from '../constants/stock-movements.constant';
import { StockMovementType } from '../enums/stock-movements.enum';

@Entity({ name: 'stock_movements' })
export class StockMovementEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'product_id', type: 'char', length: 36 })
  productId: string;

  @Column({ type: 'enum', enum: StockMovementType })
  type: StockMovementType;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ name: 'occurred_on', type: 'date' })
  occurredOn: string;

  @Column({ name: 'responsible_id', type: 'char', length: 36 })
  responsibleId: string;

  @ManyToOne(() => EmployeeEntity)
  @JoinColumn({ name: 'responsible_id' })
  responsible: EmployeeEntity;

  @Column({ type: 'varchar', length: REASON_MAX_LENGTH, nullable: true })
  reason: string | null;

  @Column({ name: 'supplier_id', type: 'char', length: 36, nullable: true })
  supplierId: string | null;

  @ManyToOne(() => SupplierEntity)
  @JoinColumn({ name: 'supplier_id' })
  supplier: SupplierEntity | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt: Date;
}
