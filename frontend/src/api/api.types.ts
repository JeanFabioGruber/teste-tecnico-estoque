export interface Page<T> {
  items: T[];
  total: number;
}

// ─── Categories ───────────────────────────────────────────

export interface Category {
  id: string;
  name: string;
}

export interface CategoryInput {
  name: string;
}

// ─── Suppliers ────────────────────────────────────────────

export interface Supplier {
  id: string;
  name: string;
  taxId: string | null;
}

export interface SupplierInput {
  name: string;
  taxId?: string;
}

// ─── Employees ────────────────────────────────────────────

export interface Employee {
  id: string;
  name: string;
}

export interface EmployeeInput {
  name: string;
}

// ─── Products ─────────────────────────────────────────────

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: Category;
  costPriceCents: number;
  salePriceCents: number;
  minStock: number;
  active: boolean;
  balance: number;
  belowMinimum: boolean;
}

export interface ProductInput {
  sku: string;
  name: string;
  categoryId: string;
  costPriceCents: number;
  salePriceCents: number;
  minStock: number;
}

export interface ProductUpdate extends ProductInput {
  active: boolean;
}

export interface StockValue {
  totalCostCents: number;
}

// ─── Stock movements ──────────────────────────────────────

export type StockMovementType = 'IN' | 'OUT' | 'ADJUSTMENT';

export interface StockMovement {
  id: string;
  productId: string;
  type: StockMovementType;
  quantity: number;
  occurredOn: string;
  responsible: Employee;
  reason: string | null;
  supplier: { id: string; name: string } | null;
}

export interface StockMovementInput {
  type: StockMovementType;
  quantity: number;
  occurredOn: string;
  responsibleId: string;
  reason?: string;
  supplierId?: string;
}

export interface MonthlyTotals {
  month: string;
  entries: number;
  exits: number;
}

export interface Period {
  from?: string;
  to?: string;
}
