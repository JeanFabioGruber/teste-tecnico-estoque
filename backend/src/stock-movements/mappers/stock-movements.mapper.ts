import { StockMovementEntity } from '../entities/stock-movement.entity';
import { StockMovementResponse } from '../interfaces/stock-movements.interface';

export class StockMovementsMapper {
  static mapOne(movement: StockMovementEntity): StockMovementResponse {
    return {
      id: movement.id,
      productId: movement.productId,
      type: movement.type,
      quantity: movement.quantity,
      occurredOn: movement.occurredOn,
      responsible: { id: movement.responsible.id, name: movement.responsible.name },
      reason: movement.reason,
      supplier: movement.supplier
        ? { id: movement.supplier.id, name: movement.supplier.name }
        : null,
    };
  }

  static mapMany(movements: StockMovementEntity[]): StockMovementResponse[] {
    return movements.map((movement) => StockMovementsMapper.mapOne(movement));
  }
}
