import type { StockMovement, StockMovementInput, StockMovementType } from '../../api/api.types';
import { INTEGER_PATTERN, MAX_QUANTITY } from './movements.constants';
import type { MovementFormValues } from './movements.types';

// Only the fields the form shows for the chosen type go to the API.
export function buildMovementInput(values: MovementFormValues): StockMovementInput | null {
  if (!INTEGER_PATTERN.test(values.quantity)) return null;
  const quantity = Number(values.quantity);
  const fitsType = values.type === 'ADJUSTMENT' ? quantity !== 0 : quantity > 0;
  if (!fitsType || Math.abs(quantity) > MAX_QUANTITY) return null;

  const input: StockMovementInput = {
    type: values.type,
    quantity,
    occurredOn: values.occurredOn,
    responsibleId: values.responsibleId,
  };
  if (values.type === 'IN' && values.supplierId) {
    input.supplierId = values.supplierId;
  }
  const reason = values.reason.trim();
  if (values.type === 'ADJUSTMENT' && reason) {
    input.reason = reason;
  }
  return input;
}

export function formatBalanceChange(type: StockMovementType, quantity: number): string {
  const change = type === 'OUT' ? -quantity : quantity;
  return change > 0 ? `+${change}` : String(change);
}

export function movementDetail(movement: StockMovement): string {
  return movement.supplier?.name ?? movement.reason ?? '';
}
