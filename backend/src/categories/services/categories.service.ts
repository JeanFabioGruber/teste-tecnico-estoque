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
import { SaveCategoryDto } from '../dtos/categories.dto';
import { CategoryEntity } from '../entities/category.entity';
import { CategoryResponse } from '../interfaces/categories.interface';
import { CategoriesMapper } from '../mappers/categories.mapper';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(CategoryEntity)
    private readonly categoriesRepository: Repository<CategoryEntity>,
  ) {}

  async create(dto: SaveCategoryDto): Promise<CategoryResponse> {
    try {
      const category = this.categoriesRepository.create({ name: dto.name });
      return CategoriesMapper.mapOne(await this.categoriesRepository.save(category));
    } catch (error) {
      throw this.toConflictWhenDuplicate(error, dto.name);
    }
  }

  async findPage(query: PageQueryDto): Promise<Page<CategoryResponse>> {
    const [categories, total] = await this.categoriesRepository.findAndCount({
      order: { name: 'ASC', id: 'ASC' },
      take: query.limit ?? PAGE_SIZE_DEFAULT,
      skip: query.offset ?? 0,
    });
    return { items: CategoriesMapper.mapMany(categories), total };
  }

  async findOne(id: string): Promise<CategoryResponse> {
    const category = await this.categoriesRepository.findOneBy({ id });
    if (!category) {
      throw new NotFoundException(`Category ${id} not found`);
    }
    return CategoriesMapper.mapOne(category);
  }

  async update(id: string, dto: SaveCategoryDto): Promise<CategoryResponse> {
    try {
      const result = await this.categoriesRepository.update({ id }, { name: dto.name });
      if (!result.affected) {
        throw new NotFoundException(`Category ${id} not found`);
      }
    } catch (error) {
      throw this.toConflictWhenDuplicate(error, dto.name);
    }
    return CategoriesMapper.mapOne(this.categoriesRepository.create({ id, name: dto.name }));
  }

  async remove(id: string): Promise<void> {
    try {
      const result = await this.categoriesRepository.delete({ id });
      if (!result.affected) {
        throw new NotFoundException(`Category ${id} not found`);
      }
    } catch (error) {
      throw isReferencedRow(error)
        ? new UnprocessableEntityException(`Category ${id} has products`)
        : error;
    }
  }

  private toConflictWhenDuplicate(error: unknown, name: string): unknown {
    return isDuplicateEntry(error)
      ? new ConflictException(`A category named ${name} already exists`)
      : error;
  }
}
