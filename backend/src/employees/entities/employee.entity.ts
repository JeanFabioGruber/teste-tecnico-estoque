import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { EMPLOYEE_NAME_MAX_LENGTH } from '../constants/employees.constant';

@Entity({ name: 'employees' })
export class EmployeeEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: EMPLOYEE_NAME_MAX_LENGTH })
  name: string;
}
