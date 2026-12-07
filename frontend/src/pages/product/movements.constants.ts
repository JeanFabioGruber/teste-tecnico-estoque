import type { StockMovementType } from '../../api/api.types';

export const MOVEMENT_TYPE_LABELS: Record<StockMovementType, string> = {
  IN: 'Entrada',
  OUT: 'Saída',
  ADJUSTMENT: 'Ajuste',
};

export const MOVEMENT_TYPE_TONES: Record<StockMovementType, string> = {
  IN: 'badge success',
  OUT: 'badge',
  ADJUSTMENT: 'badge warning',
};

export const MOVEMENT_TYPES: StockMovementType[] = ['IN', 'OUT', 'ADJUSTMENT'];
export const MOVEMENT_TABLE_COLUMNS = 4;
export const INTEGER_PATTERN = /^-?\d+$/;
export const MAX_QUANTITY = 2147483647; // INT, the quantity column of the API
export const REASON_MAX_LENGTH = 255;
