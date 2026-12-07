import { EmployeeEntity } from '../entities/employee.entity';
import { EmployeeResponse } from '../interfaces/employees.interface';

export class EmployeesMapper {
  static mapOne(employee: EmployeeEntity): EmployeeResponse {
    return {
      id: employee.id,
      name: employee.name,
    };
  }

  static mapMany(employees: EmployeeEntity[]): EmployeeResponse[] {
    return employees.map((employee) => EmployeesMapper.mapOne(employee));
  }
}
