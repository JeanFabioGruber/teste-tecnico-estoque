import { StockMovementType } from '../enums/stock-movements.enum';

export interface NamedReference {
  id: string;
  name: string;
}

export interface StockMovementResponse {
  id: string;
  productId: string;
  type: StockMovementType;
  quantity: number;
  occurredOn: string;
  responsible: NamedReference;
  reason: string | null;
  supplier: NamedReference | null;
}

// MySQL returns SUM as DECIMAL, which mysql2 hands over as text.
export interface BalanceRow {
  productId: string;
  balance: string;
}
