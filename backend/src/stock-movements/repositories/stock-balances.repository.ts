import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { BALANCE_SUM_SQL } from '../constants/stock-movements.constant';
import { StockMovementEntity } from '../entities/stock-movement.entity';
import { BalanceRow } from '../interfaces/stock-movements.interface';

@Injectable()
export class StockBalancesRepository {
  constructor(private readonly dataSource: DataSource) {}

  async findByProductIds(
    productIds: string[],
    manager: EntityManager = this.dataSource.manager,
  ): Promise<Map<string, number>> {
    const balances = new Map<string, number>();
    if (productIds.length === 0) {
      return balances;
    }
    const rows = await manager
      .createQueryBuilder(StockMovementEntity, 'movement')
      .select('movement.productId', 'productId')
      .addSelect(BALANCE_SUM_SQL, 'balance')
      .where('movement.productId IN (:...productIds)', { productIds })
      .groupBy('movement.productId')
      .getRawMany<BalanceRow>();
    for (const row of rows) {
      balances.set(row.productId, Number(row.balance));
    }
    return balances;
  }

  async findByProductId(productId: string, manager?: EntityManager): Promise<number> {
    const balances = await this.findByProductIds([productId], manager);
    return balances.get(productId) ?? 0;
  }
}
