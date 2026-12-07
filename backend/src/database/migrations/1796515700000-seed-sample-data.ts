import { MigrationInterface, QueryRunner } from 'typeorm';

type Row = (string | number | null)[];

const CATEGORY = {
  brakes: '10000000-0000-4000-8000-000000000001',
  filters: '10000000-0000-4000-8000-000000000002',
  suspension: '10000000-0000-4000-8000-000000000003',
  electrical: '10000000-0000-4000-8000-000000000004',
  engine: '10000000-0000-4000-8000-000000000005',
};

const SUPPLIER = {
  south: '20000000-0000-4000-8000-000000000001',
  serra: '20000000-0000-4000-8000-000000000002',
  vale: '20000000-0000-4000-8000-000000000003',
};

const EMPLOYEE = {
  purchasing: '50000000-0000-4000-8000-000000000001',
  counter: '50000000-0000-4000-8000-000000000002',
  warehouse: '50000000-0000-4000-8000-000000000003',
};

const PRODUCT = {
  brakePads: '30000000-0000-4000-8000-000000000001',
  brakeDisc: '30000000-0000-4000-8000-000000000002',
  oilFilter: '30000000-0000-4000-8000-000000000003',
  airFilter: '30000000-0000-4000-8000-000000000004',
  shockAbsorber: '30000000-0000-4000-8000-000000000005',
  battery: '30000000-0000-4000-8000-000000000006',
  headlightBulb: '30000000-0000-4000-8000-000000000007',
  sparkPlug: '30000000-0000-4000-8000-000000000008',
  timingBelt: '30000000-0000-4000-8000-000000000009',
};

const CATEGORIES: [id: string, name: string][] = [
  [CATEGORY.brakes, 'Freios'],
  [CATEGORY.filters, 'Filtros'],
  [CATEGORY.suspension, 'Suspensão'],
  [CATEGORY.electrical, 'Elétrica'],
  [CATEGORY.engine, 'Motor'],
];

const SUPPLIERS: [id: string, name: string, taxId: string | null][] = [
  [SUPPLIER.south, 'Distribuidora Sul Autopeças', '12ABC34501DE35'],
  [SUPPLIER.serra, 'Atacado Serra Peças', 'A1B2C3D4000193'],
  [SUPPLIER.vale, 'Elétrica Automotiva Vale', null],
];

const EMPLOYEES: [id: string, name: string][] = [
  [EMPLOYEE.purchasing, 'Ana Souza'],
  [EMPLOYEE.counter, 'Bruno Lima'],
  [EMPLOYEE.warehouse, 'Carla Mendes'],
];

const PRODUCTS: [
  id: string,
  sku: string,
  name: string,
  categoryId: string,
  costPriceCents: number,
  salePriceCents: number,
  minStock: number,
][] = [
  [PRODUCT.brakePads, 'FRE-001', 'Pastilha de freio dianteira', CATEGORY.brakes, 6890, 11990, 10],
  [PRODUCT.brakeDisc, 'FRE-002', 'Disco de freio ventilado', CATEGORY.brakes, 15900, 24900, 4],
  [PRODUCT.oilFilter, 'FIL-001', 'Filtro de óleo', CATEGORY.filters, 1850, 3490, 20],
  [PRODUCT.airFilter, 'FIL-002', 'Filtro de ar do motor', CATEGORY.filters, 2790, 4990, 15],
  [PRODUCT.shockAbsorber, 'SUS-001', 'Amortecedor dianteiro', CATEGORY.suspension, 18900, 29900, 4],
  [PRODUCT.battery, 'ELE-001', 'Bateria 60Ah', CATEGORY.electrical, 39900, 54900, 3],
  [PRODUCT.headlightBulb, 'ELE-002', 'Lâmpada H4 12V', CATEGORY.electrical, 1290, 2490, 25],
  [PRODUCT.sparkPlug, 'MOT-001', 'Vela de ignição', CATEGORY.engine, 1590, 2990, 40],
  [PRODUCT.timingBelt, 'MOT-002', 'Correia dentada', CATEGORY.engine, 8990, 14990, 6],
];

const MOVEMENTS: [
  productId: string,
  type: string,
  quantity: number,
  occurredOn: string,
  responsibleId: string,
  reason: string | null,
  supplierId: string | null,
][] = [
  [PRODUCT.brakePads, 'IN', 30, '2026-11-03', EMPLOYEE.purchasing, null, SUPPLIER.south],
  [PRODUCT.brakePads, 'OUT', 12, '2026-11-14', EMPLOYEE.counter, null, null],
  [PRODUCT.brakePads, 'OUT', 10, '2026-11-27', EMPLOYEE.counter, null, null],
  [PRODUCT.brakeDisc, 'IN', 10, '2026-11-03', EMPLOYEE.purchasing, null, SUPPLIER.south],
  [PRODUCT.brakeDisc, 'OUT', 3, '2026-11-20', EMPLOYEE.counter, null, null],
  [PRODUCT.oilFilter, 'IN', 60, '2026-11-05', EMPLOYEE.purchasing, null, SUPPLIER.serra],
  [PRODUCT.oilFilter, 'OUT', 25, '2026-11-18', EMPLOYEE.counter, null, null],
  [PRODUCT.oilFilter, 'OUT', 18, '2026-12-02', EMPLOYEE.counter, null, null],
  [PRODUCT.airFilter, 'IN', 40, '2026-11-05', EMPLOYEE.purchasing, null, SUPPLIER.serra],
  [PRODUCT.airFilter, 'OUT', 12, '2026-11-25', EMPLOYEE.counter, null, null],
  [
    PRODUCT.airFilter,
    'ADJUSTMENT',
    -2,
    '2026-11-26',
    EMPLOYEE.warehouse,
    'Embalagem danificada',
    null,
  ],
  [PRODUCT.shockAbsorber, 'IN', 8, '2026-11-10', EMPLOYEE.purchasing, null, SUPPLIER.south],
  [PRODUCT.shockAbsorber, 'OUT', 2, '2026-11-28', EMPLOYEE.counter, null, null],
  [PRODUCT.battery, 'IN', 6, '2026-11-12', EMPLOYEE.purchasing, null, SUPPLIER.vale],
  [PRODUCT.battery, 'OUT', 4, '2026-12-01', EMPLOYEE.counter, null, null],
  [PRODUCT.headlightBulb, 'IN', 100, '2026-11-12', EMPLOYEE.purchasing, null, SUPPLIER.vale],
  [PRODUCT.headlightBulb, 'OUT', 45, '2026-11-21', EMPLOYEE.counter, null, null],
  [
    PRODUCT.headlightBulb,
    'ADJUSTMENT',
    3,
    '2026-11-30',
    EMPLOYEE.warehouse,
    'Contagem do inventário',
    null,
  ],
  [PRODUCT.sparkPlug, 'IN', 120, '2026-11-07', EMPLOYEE.purchasing, null, SUPPLIER.serra],
  [PRODUCT.sparkPlug, 'OUT', 64, '2026-11-24', EMPLOYEE.counter, null, null],
  [PRODUCT.sparkPlug, 'OUT', 30, '2026-12-04', EMPLOYEE.counter, null, null],
];

export class SeedSampleData1796515700000 implements MigrationInterface {
  name = 'SeedSampleData1796515700000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await insertRows(queryRunner, 'categories (id, name)', CATEGORIES);
    await insertRows(queryRunner, 'suppliers (id, name, tax_id)', SUPPLIERS);
    await insertRows(queryRunner, 'employees (id, name)', EMPLOYEES);
    await insertRows(
      queryRunner,
      'products (id, sku, name, category_id, cost_price_cents, sale_price_cents, min_stock)',
      PRODUCTS,
    );
    await insertRows(
      queryRunner,
      'stock_movements (id, product_id, type, quantity, occurred_on, responsible_id, reason, supplier_id)',
      MOVEMENTS.map((movement, index) => [movementId(index), ...movement]),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await deleteByIds(
      queryRunner,
      'stock_movements',
      MOVEMENTS.map((_, index) => movementId(index)),
    );
    await deleteByIds(queryRunner, 'products', Object.values(PRODUCT));
    await deleteByIds(queryRunner, 'employees', Object.values(EMPLOYEE));
    await deleteByIds(queryRunner, 'suppliers', Object.values(SUPPLIER));
    await deleteByIds(queryRunner, 'categories', Object.values(CATEGORY));
  }
}

function movementId(index: number): string {
  return `40000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`;
}

async function insertRows(queryRunner: QueryRunner, target: string, rows: Row[]): Promise<void> {
  const values = rows.map((row) => `(${placeholders(row.length)})`).join(', ');
  await queryRunner.query(`INSERT INTO ${target} VALUES ${values}`, rows.flat());
}

async function deleteByIds(queryRunner: QueryRunner, table: string, ids: string[]): Promise<void> {
  await queryRunner.query(`DELETE FROM ${table} WHERE id IN (${placeholders(ids.length)})`, ids);
}

function placeholders(count: number): string {
  return Array.from({ length: count }, () => '?').join(', ');
}
