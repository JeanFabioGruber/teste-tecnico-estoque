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
import {
  isDuplicateEntry,
  isMissingReference,
  isReferencedRow,
} from '../../common/helpers/database-error.helper';
import { Page } from '../../common/interfaces/page.interface';
import { StockBalancesRepository } from '../../stock-movements/repositories/stock-balances.repository';
import { CreateProductDto, UpdateProductDto } from '../dtos/products.dto';
import { ProductEntity } from '../entities/product.entity';
import { ProductResponse, StockValueResponse } from '../interfaces/products.interface';
import { ProductsMapper } from '../mappers/products.mapper';
import { buildProductsCsv } from '../helpers/products-csv.helper';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productsRepository: Repository<ProductEntity>,
    private readonly balancesRepository: StockBalancesRepository,
  ) {}

  async create(dto: CreateProductDto): Promise<ProductResponse> {
    const product = this.productsRepository.create({
      sku: dto.sku,
      name: dto.name,
      categoryId: dto.categoryId,
      costPriceCents: dto.costPriceCents,
      salePriceCents: dto.salePriceCents,
      minStock: dto.minStock,
      active: true,
    });
    try {
      await this.productsRepository.insert(product);
    } catch (error) {
      throw this.toApiError(error, dto);
    }
    return this.findOne(product.id);
  }

  async findPage(query: PageQueryDto): Promise<Page<ProductResponse>> {
    const [products, total] = await this.productsRepository.findAndCount({
      relations: { category: true },
      order: { name: 'ASC', id: 'ASC' },
      take: query.limit ?? PAGE_SIZE_DEFAULT,
      skip: query.offset ?? 0,
    });
    const balances = await this.balancesRepository.findByProductIds(
      products.map((product) => product.id),
    );
    return { items: ProductsMapper.mapMany(products, balances), total };
  }

  async findStockValue(): Promise<StockValueResponse> {
    const products = await this.productsRepository.find({
      select: { id: true, costPriceCents: true },
    });
    const balances = await this.balancesRepository.findByProductIds(
      products.map((product) => product.id),
    );
    const totalCostCents = products.reduce(
      (total, product) => total + product.costPriceCents * (balances.get(product.id) ?? 0),
      0,
    );
    return { totalCostCents };
  }

  async findOne(id: string): Promise<ProductResponse> {
    const product = await this.productsRepository.findOne({
      where: { id },
      relations: { category: true },
    });
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return ProductsMapper.mapOne(product, await this.balancesRepository.findByProductId(id));
  }

  async exportCsv(): Promise<string> {
    const products = await this.productsRepository.find({
      relations: { category: true },
      order: { name: 'ASC', id: 'ASC' },
    });
    const balances = await this.balancesRepository.findByProductIds(
      products.map((product) => product.id),
    );
    return buildProductsCsv(ProductsMapper.mapMany(products, balances));
  }

  async update(id: string, dto: UpdateProductDto): Promise<ProductResponse> {
    try {
      const result = await this.productsRepository.update(
        { id },
        {
          sku: dto.sku,
          name: dto.name,
          categoryId: dto.categoryId,
          costPriceCents: dto.costPriceCents,
          salePriceCents: dto.salePriceCents,
          minStock: dto.minStock,
          active: dto.active,
        },
      );
      if (!result.affected) {
        throw new NotFoundException(`Product ${id} not found`);
      }
    } catch (error) {
      throw this.toApiError(error, dto);
    }
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    try {
      const result = await this.productsRepository.delete({ id });
      if (!result.affected) {
        throw new NotFoundException(`Product ${id} not found`);
      }
    } catch (error) {
      throw isReferencedRow(error)
        ? new UnprocessableEntityException(
            `Product ${id} has stock movements; deactivate it instead`,
          )
        : error;
    }
  }

  private toApiError(error: unknown, dto: CreateProductDto): unknown {
    if (isDuplicateEntry(error)) {
      return new ConflictException(`SKU ${dto.sku} is already in use`);
    }
    if (isMissingReference(error)) {
      return new NotFoundException(`Category ${dto.categoryId} not found`);
    }
    return error;
  }
}
