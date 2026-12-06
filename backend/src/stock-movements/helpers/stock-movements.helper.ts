import { Between, FindOperator, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { StockMovementType } from '../enums/stock-movements.enum';

export function getBalanceChange(type: StockMovementType, quantity: number): number {
  return type === StockMovementType.OUT ? -quantity : quantity;
}

export function buildPeriod(from?: string, to?: string): FindOperator<string> | undefined {
  if (from && to) {
    return Between(from, to);
  }
  if (from) {
    return MoreThanOrEqual(from);
  }
  if (to) {
    return LessThanOrEqual(to);
  }
  return undefined;
}
