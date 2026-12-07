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
import { SaveSupplierDto } from '../dtos/suppliers.dto';
import { SupplierEntity } from '../entities/supplier.entity';
import { SupplierResponse } from '../interfaces/suppliers.interface';
import { SuppliersMapper } from '../mappers/suppliers.mapper';

@Injectable()
export class SuppliersService {
  constructor(
    @InjectRepository(SupplierEntity)
    private readonly suppliersRepository: Repository<SupplierEntity>,
  ) {}

  async create(dto: SaveSupplierDto): Promise<SupplierResponse> {
    try {
      const supplier = this.suppliersRepository.create({
        name: dto.name,
        taxId: dto.taxId ?? null,
      });
      return SuppliersMapper.mapOne(await this.suppliersRepository.save(supplier));
    } catch (error) {
      throw this.toConflictWhenDuplicate(error, dto.taxId);
    }
  }

  async findPage(query: PageQueryDto): Promise<Page<SupplierResponse>> {
    const [suppliers, total] = await this.suppliersRepository.findAndCount({
      order: { name: 'ASC', id: 'ASC' },
      take: query.limit ?? PAGE_SIZE_DEFAULT,
      skip: query.offset ?? 0,
    });
    return { items: SuppliersMapper.mapMany(suppliers), total };
  }

  async findOne(id: string): Promise<SupplierResponse> {
    const supplier = await this.suppliersRepository.findOneBy({ id });
    if (!supplier) {
      throw new NotFoundException(`Supplier ${id} not found`);
    }
    return SuppliersMapper.mapOne(supplier);
  }

  async update(id: string, dto: SaveSupplierDto): Promise<SupplierResponse> {
    const taxId = dto.taxId ?? null;
    try {
      const result = await this.suppliersRepository.update({ id }, { name: dto.name, taxId });
      if (!result.affected) {
        throw new NotFoundException(`Supplier ${id} not found`);
      }
    } catch (error) {
      throw this.toConflictWhenDuplicate(error, dto.taxId);
    }
    return SuppliersMapper.mapOne(this.suppliersRepository.create({ id, name: dto.name, taxId }));
  }

  async remove(id: string): Promise<void> {
    try {
      const result = await this.suppliersRepository.delete({ id });
      if (!result.affected) {
        throw new NotFoundException(`Supplier ${id} not found`);
      }
    } catch (error) {
      throw isReferencedRow(error)
        ? new UnprocessableEntityException(`Supplier ${id} has stock movements`)
        : error;
    }
  }

  private toConflictWhenDuplicate(error: unknown, taxId: string | undefined): unknown {
    return isDuplicateEntry(error)
      ? new ConflictException(`Tax id ${taxId} is already in use`)
      : error;
  }
}
