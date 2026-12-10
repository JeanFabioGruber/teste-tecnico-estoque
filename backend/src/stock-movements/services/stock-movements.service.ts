import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, FindOptionsWhere, Repository } from 'typeorm';
import { PAGE_SIZE_DEFAULT } from '../../common/constants/page.constant';
import { Page } from '../../common/interfaces/page.interface';
import { EmployeeEntity } from '../../employees/entities/employee.entity';
import { ProductEntity } from '../../products/entities/product.entity';
import { SupplierEntity } from '../../suppliers/entities/supplier.entity';
import { MONTHLY_TOTALS_MONTHS } from '../constants/stock-movements.constant';
import { CreateStockMovementDto, ListStockMovementsQueryDto } from '../dtos/stock-movements.dto';
import { StockMovementEntity } from '../entities/stock-movement.entity';
import { StockMovementType } from '../enums/stock-movements.enum';
import { buildPeriod, getBalanceChange } from '../helpers/stock-movements.helper';
import {
  MonthlyTotalsResponse,
  MonthlyTotalsRow,
  StockMovementResponse,
} from '../interfaces/stock-movements.interface';
import { StockMovementsMapper } from '../mappers/stock-movements.mapper';
import { StockBalancesRepository } from '../repositories/stock-balances.repository';

@Injectable()
export class StockMovementsService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(StockMovementEntity)
    private readonly movementsRepository: Repository<StockMovementEntity>,
    @InjectRepository(ProductEntity)
    private readonly productsRepository: Repository<ProductEntity>,
    private readonly balancesRepository: StockBalancesRepository,
  ) {}

  // The product row lock makes movements of one product wait for each other, and READ COMMITTED
  // lets the balance read see what the previous one committed. The shared locks keep the
  // responsible and the supplier from being deleted before the movement is committed.
  register(productId: string, dto: CreateStockMovementDto): Promise<StockMovementResponse> {
    return this.dataSource.transaction('READ COMMITTED', async (manager) => {
      const product = await manager.findOne(ProductEntity, {
        where: { id: productId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!product) {
        throw new NotFoundException(`Product ${productId} not found`);
      }
      const responsible = await manager.findOne(EmployeeEntity, {
        where: { id: dto.responsibleId },
        lock: { mode: 'pessimistic_read' },
      });
      if (!responsible) {
        throw new NotFoundException(`Employee ${dto.responsibleId} not found`);
      }
      const supplier = dto.supplierId
        ? await manager.findOne(SupplierEntity, {
            where: { id: dto.supplierId },
            lock: { mode: 'pessimistic_read' },
          })
        : null;
      if (dto.supplierId && !supplier) {
        throw new NotFoundException(`Supplier ${dto.supplierId} not found`);
      }
      const change = getBalanceChange(dto.type, dto.quantity);
      if (change < 0) {
        const balance = await this.balancesRepository.findByProductId(productId, manager);
        if (balance + change < 0) {
          throw new UnprocessableEntityException(
            `Product ${productId} has ${balance} in stock, not enough for a change of ${change}`,
          );
        }
      }
      const movement = manager.create(StockMovementEntity, {
        productId,
        type: dto.type,
        quantity: dto.quantity,
        occurredOn: dto.occurredOn,
        responsibleId: responsible.id,
        reason: dto.reason ?? null,
        supplierId: supplier?.id ?? null,
      });
      await manager.insert(StockMovementEntity, movement);
      movement.responsible = responsible;
      movement.supplier = supplier;
      return StockMovementsMapper.mapOne(movement);
    });
  }

  async findByProduct(
    productId: string,
    query: ListStockMovementsQueryDto,
  ): Promise<Page<StockMovementResponse>> {
    if (!(await this.productsRepository.existsBy({ id: productId }))) {
      throw new NotFoundException(`Product ${productId} not found`);
    }
    const where: FindOptionsWhere<StockMovementEntity> = { productId };
    const period = buildPeriod(query.from, query.to);
    if (period) {
      where.occurredOn = period;
    }
    const [movements, total] = await this.movementsRepository.findAndCount({
      where,
      relations: { responsible: true, supplier: true },
      order: { occurredOn: 'DESC', createdAt: 'DESC', id: 'DESC' },
      take: query.limit ?? PAGE_SIZE_DEFAULT,
      skip: query.offset ?? 0,
    });
    return { items: StockMovementsMapper.mapMany(movements), total };
  }

  async findMonthlyTotals(): Promise<MonthlyTotalsResponse[]> {
    const rows = await this.movementsRepository
      .createQueryBuilder('movement')
      .select("DATE_FORMAT(movement.occurred_on, '%Y-%m')", 'month')
      .addSelect(quantitySumOf(StockMovementType.IN), 'entries')
      .addSelect(quantitySumOf(StockMovementType.OUT), 'exits')
      .where('movement.type IN (:...types)', {
        types: [StockMovementType.IN, StockMovementType.OUT],
      })
      .groupBy('month')
      .orderBy('month', 'DESC')
      .limit(MONTHLY_TOTALS_MONTHS)
      .getRawMany<MonthlyTotalsRow>();
    return rows.reverse().map((row) => ({
      month: row.month,
      entries: Number(row.entries),
      exits: Number(row.exits),
    }));
  }
}

function quantitySumOf(type: StockMovementType): string {
  return `SUM(CASE WHEN movement.type = '${type}' THEN movement.quantity ELSE 0 END)`;
}
