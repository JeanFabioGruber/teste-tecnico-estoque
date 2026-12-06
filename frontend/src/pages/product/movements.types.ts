import type { StockMovementType } from '../../api/api.types';

export interface MovementFormValues {
  type: StockMovementType;
  quantity: string;
  occurredOn: string;
  responsibleId: string;
  supplierId: string;
  reason: string;
}
