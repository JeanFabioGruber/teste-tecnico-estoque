import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PAGE_SIZE_DEFAULT } from '../../common/constants/page.constant';
import { PageQueryDto } from '../../common/dtos/page-query.dto';
import { isDuplicateEntry, isReferencedRow } from '../../common/helpers/database-error.helper';
import { Page } from '../../common/interfaces/page.interface';
import { SaveEmployeeDto } from '../dtos/employees.dto';
import { EmployeeEntity } from '../entities/employee.entity';
import { EmployeeResponse } from '../interfaces/employees.interface';
import { EmployeesMapper } from '../mappers/employees.mapper';

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(EmployeeEntity)
    private readonly employeesRepository: Repository<EmployeeEntity>,
  ) {}

  async create(dto: SaveEmployeeDto): Promise<EmployeeResponse> {
    try {
      const employee = this.employeesRepository.create({ name: dto.name });
      return EmployeesMapper.mapOne(await this.employeesRepository.save(employee));
    } catch (error) {
      throw this.toConflictWhenDuplicate(error, dto.name);
    }
  }

  async findPage(query: PageQueryDto): Promise<Page<EmployeeResponse>> {
    const [employees, total] = await this.employeesRepository.findAndCount({
      order: { name: 'ASC', id: 'ASC' },
      take: query.limit ?? PAGE_SIZE_DEFAULT,
      skip: query.offset ?? 0,
    });
    return { items: EmployeesMapper.mapMany(employees), total };
  }

  async findOne(id: string): Promise<EmployeeResponse> {
    const employee = await this.employeesRepository.findOneBy({ id });
    if (!employee) {
      throw new NotFoundException(`Employee ${id} not found`);
    }
    return EmployeesMapper.mapOne(employee);
  }

  async update(id: string, dto: SaveEmployeeDto): Promise<EmployeeResponse> {
    try {
      const result = await this.employeesRepository.update({ id }, { name: dto.name });
      if (!result.affected) {
        throw new NotFoundException(`Employee ${id} not found`);
      }
    } catch (error) {
      throw this.toConflictWhenDuplicate(error, dto.name);
    }
    return EmployeesMapper.mapOne(this.employeesRepository.create({ id, name: dto.name }));
  }

  async remove(id: string): Promise<void> {
    try {
      const result = await this.employeesRepository.delete({ id });
      if (!result.affected) {
        throw new NotFoundException(`Employee ${id} not found`);
      }
    } catch (error) {
      throw isReferencedRow(error)
        ? new UnprocessableEntityException(`Employee ${id} is responsible for stock movements`)
        : error;
    }
  }

  private toConflictWhenDuplicate(error: unknown, name: string): unknown {
    return isDuplicateEntry(error)
      ? new ConflictException(`An employee named ${name} already exists`)
      : error;
  }
}
