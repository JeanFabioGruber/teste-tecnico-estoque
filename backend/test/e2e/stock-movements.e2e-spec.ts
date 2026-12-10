import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { clearDatabase, startTestApp } from './support/test-app';

const UNKNOWN_ID = '6f0c1d2e-3a4b-4c5d-8e9f-0a1b2c3d4e5f';

describe('stock movements (e2e)', () => {
  let app: INestApplication;
  let categoryId: string;
  let supplierId: string;
  let responsibleId: string;
  let productCount = 0;

  function api() {
    return request(app.getHttpServer());
  }

  async function createProduct(minStock = 0): Promise<string> {
    productCount += 1;
    const sku = `FIL-${productCount}`;
    const response = await api()
      .post('/products')
      .send({
        sku,
        name: `Filtro de óleo ${sku}`,
        categoryId,
        costPriceCents: 1850,
        salePriceCents: 3490,
        minStock,
      })
      .expect(201);
    return response.body.id;
  }

  function move(productId: string, movement: Record<string, unknown>) {
    return api()
      .post(`/products/${productId}/movements`)
      .send({ occurredOn: '2026-12-06', responsibleId, ...movement });
  }

  async function balanceOf(productId: string): Promise<number> {
    const response = await api().get(`/products/${productId}`).expect(200);
    return response.body.balance;
  }

  beforeAll(async () => {
    app = await startTestApp();
  });

  beforeEach(async () => {
    await clearDatabase(app);
    const category = await api().post('/categories').send({ name: 'Filtros' }).expect(201);
    categoryId = category.body.id;
    const supplier = await api()
      .post('/suppliers')
      .send({ name: 'Distribuidora Sul', taxId: '11222333000181' })
      .expect(201);
    supplierId = supplier.body.id;
    const employee = await api().post('/employees').send({ name: 'Ana Souza' }).expect(201);
    responsibleId = employee.body.id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('keeps the balance from entries, exits and adjustments', async () => {
    const productId = await createProduct();

    const entry = await move(productId, { type: 'IN', quantity: 20, supplierId }).expect(201);
    expect(entry.body).toEqual({
      id: expect.any(String),
      productId,
      type: 'IN',
      quantity: 20,
      occurredOn: '2026-12-06',
      responsible: { id: responsibleId, name: 'Ana Souza' },
      reason: null,
      supplier: { id: supplierId, name: 'Distribuidora Sul' },
    });
    await move(productId, { type: 'OUT', quantity: 5 }).expect(201);
    await move(productId, { type: 'ADJUSTMENT', quantity: -2, reason: 'Avaria' }).expect(201);
    await move(productId, { type: 'ADJUSTMENT', quantity: 1, reason: 'Contagem' }).expect(201);

    expect(await balanceOf(productId)).toBe(14);
    await api()
      .get('/products')
      .expect(200)
      .expect(({ body }) => expect(body.items[0].balance).toBe(14));
  });

  it('marks a product whose balance is under its minimum stock', async () => {
    const productId = await createProduct(10);
    const withoutMinimum = await createProduct(0);

    await api()
      .get(`/products/${productId}`)
      .expect(({ body }) =>
        expect(body).toEqual(expect.objectContaining({ balance: 0, belowMinimum: true })),
      );
    await move(productId, { type: 'IN', quantity: 9 }).expect(201);
    await api()
      .get(`/products/${productId}`)
      .expect(({ body }) => expect(body.belowMinimum).toBe(true));
    await move(productId, { type: 'IN', quantity: 1 }).expect(201);
    await api()
      .get(`/products/${productId}`)
      .expect(({ body }) =>
        expect(body).toEqual(expect.objectContaining({ balance: 10, belowMinimum: false })),
      );
    await api()
      .get(`/products/${withoutMinimum}`)
      .expect(({ body }) => expect(body.belowMinimum).toBe(false));
  });

  it('refuses an exit larger than the balance and keeps the balance as it was', async () => {
    const productId = await createProduct();
    await move(productId, { type: 'IN', quantity: 5 }).expect(201);

    await move(productId, { type: 'OUT', quantity: 6 }).expect(422);

    expect(await balanceOf(productId)).toBe(5);
    await api()
      .get(`/products/${productId}/movements`)
      .expect(({ body }) => expect(body.total).toBe(1));
  });

  it('refuses a negative adjustment that would leave the balance below zero', async () => {
    const productId = await createProduct();
    await move(productId, { type: 'IN', quantity: 3 }).expect(201);

    await move(productId, { type: 'ADJUSTMENT', quantity: -4, reason: 'Contagem' }).expect(422);
    await move(productId, { type: 'ADJUSTMENT', quantity: -3, reason: 'Contagem' }).expect(201);

    expect(await balanceOf(productId)).toBe(0);
  });

  it('lets through only the simultaneous exits the balance covers', async () => {
    const productId = await createProduct();
    await move(productId, { type: 'IN', quantity: 10 }).expect(201);

    const responses = await Promise.all(
      Array.from({ length: 5 }, () => move(productId, { type: 'OUT', quantity: 3 })),
    );

    expect(responses.map((response) => response.status).sort()).toEqual([201, 201, 201, 422, 422]);
    expect(await balanceOf(productId)).toBe(1);
  });

  it('asks for a reason on adjustments and keeps the one given on other movements', async () => {
    const productId = await createProduct();

    await move(productId, { type: 'ADJUSTMENT', quantity: 2 }).expect(400);
    await move(productId, { type: 'ADJUSTMENT', quantity: 2, reason: '   ' }).expect(400);
    await move(productId, { type: 'IN', quantity: 2 }).expect(201);
    await move(productId, { type: 'OUT', quantity: 1, reason: 'Venda no balcão' })
      .expect(201)
      .expect(({ body }) => expect(body.reason).toBe('Venda no balcão'));
  });

  it('takes a supplier only on entries and answers not found for a supplier that does not exist', async () => {
    const productId = await createProduct();
    await move(productId, { type: 'IN', quantity: 5 }).expect(201);

    await move(productId, { type: 'OUT', quantity: 1, supplierId }).expect(400);
    await move(productId, {
      type: 'ADJUSTMENT',
      quantity: 1,
      reason: 'Contagem',
      supplierId,
    }).expect(400);
    await move(productId, { type: 'IN', quantity: 1, supplierId: UNKNOWN_ID }).expect(404);

    expect(await balanceOf(productId)).toBe(5);
  });

  it('answers not found for a responsible that does not exist', async () => {
    const productId = await createProduct();

    await move(productId, { type: 'IN', quantity: 1, responsibleId: UNKNOWN_ID }).expect(404);

    expect(await balanceOf(productId)).toBe(0);
  });

  it('refuses invalid quantities, dates and fields the API does not know', async () => {
    const productId = await createProduct();
    const invalid = [
      { type: 'IN', quantity: 0 },
      { type: 'OUT', quantity: -1 },
      { type: 'ADJUSTMENT', quantity: 0, reason: 'Contagem' },
      { type: 'IN', quantity: 1.5 },
      { type: 'IN', quantity: 2147483648 },
      { type: 'SALE', quantity: 1 },
      { type: 'IN', quantity: 1, occurredOn: '2026-02-30' },
      { type: 'IN', quantity: 1, occurredOn: '06/12/2026' },
      { type: 'IN', quantity: 1, occurredOn: '2026-12-06T10:00:00Z' },
      { type: 'IN', quantity: 1, responsibleId: null },
      { type: 'IN', quantity: 1, responsibleId: 'not-a-uuid' },
      { type: 'IN', quantity: 1, price: 100 },
    ];
    for (const movement of invalid) {
      await move(productId, movement).expect(400);
    }
    expect(await balanceOf(productId)).toBe(0);
  });

  it('answers not found for a product that does not exist and bad request for an id that is not a uuid', async () => {
    await move(UNKNOWN_ID, { type: 'IN', quantity: 1 }).expect(404);
    await api().get(`/products/${UNKNOWN_ID}/movements`).expect(404);
    await api().get('/products/not-a-uuid/movements').expect(400);
  });

  it('keeps the movement date as typed', async () => {
    const productId = await createProduct();

    await move(productId, { type: 'IN', quantity: 1, occurredOn: '2026-12-01' })
      .expect(201)
      .expect(({ body }) => expect(body.occurredOn).toBe('2026-12-01'));
    await api()
      .get(`/products/${productId}/movements`)
      .expect(({ body }) => expect(body.items[0].occurredOn).toBe('2026-12-01'));
  });

  it('lists the history newest first and filters it by period', async () => {
    const productId = await createProduct();
    await move(productId, { type: 'IN', quantity: 10, occurredOn: '2026-11-28' }).expect(201);
    await move(productId, { type: 'OUT', quantity: 1, occurredOn: '2026-12-01' }).expect(201);
    await move(productId, { type: 'OUT', quantity: 2, occurredOn: '2026-12-01' }).expect(201);
    await move(productId, { type: 'OUT', quantity: 3, occurredOn: '2026-12-05' }).expect(201);

    function quantities(body: { items: { quantity: number }[] }): number[] {
      return body.items.map((movement) => movement.quantity);
    }

    await api()
      .get(`/products/${productId}/movements`)
      .expect(200)
      .expect(({ body }) => {
        expect(body.total).toBe(4);
        expect(quantities(body)).toEqual([3, 2, 1, 10]);
      });
    await api()
      .get(`/products/${productId}/movements?from=2026-12-01&to=2026-12-01`)
      .expect(({ body }) => expect(quantities(body)).toEqual([2, 1]));
    await api()
      .get(`/products/${productId}/movements?from=2026-12-02`)
      .expect(({ body }) => expect(quantities(body)).toEqual([3]));
    await api()
      .get(`/products/${productId}/movements?to=2026-11-30`)
      .expect(({ body }) => expect(quantities(body)).toEqual([10]));
    await api()
      .get(`/products/${productId}/movements?limit=1&offset=1`)
      .expect(({ body }) => {
        expect(body.total).toBe(4);
        expect(quantities(body)).toEqual([2]);
      });
    await api().get(`/products/${productId}/movements?from=2026-12-05&to=2026-12-01`).expect(400);
    await api().get(`/products/${productId}/movements?from=01/12/2026`).expect(400);
  });

  it('refuses to delete a product with movements, which can still be deactivated', async () => {
    const productId = await createProduct();
    await move(productId, { type: 'IN', quantity: 1 }).expect(201);

    await api().delete(`/products/${productId}`).expect(422);

    const product = await api().get(`/products/${productId}`).expect(200);
    await api()
      .put(`/products/${productId}`)
      .send({
        sku: product.body.sku,
        name: product.body.name,
        categoryId,
        costPriceCents: product.body.costPriceCents,
        salePriceCents: product.body.salePriceCents,
        minStock: product.body.minStock,
        active: false,
      })
      .expect(200)
      .expect(({ body }) =>
        expect(body).toEqual(expect.objectContaining({ active: false, balance: 1 })),
      );
  });

  it('refuses to delete a supplier with movements', async () => {
    const productId = await createProduct();
    await move(productId, { type: 'IN', quantity: 1, supplierId }).expect(201);

    await api().delete(`/suppliers/${supplierId}`).expect(422);
    await api().get(`/suppliers/${supplierId}`).expect(200);
  });

  it('refuses to delete an employee who is responsible for movements', async () => {
    const productId = await createProduct();
    await move(productId, { type: 'IN', quantity: 1 }).expect(201);

    await api().delete(`/employees/${responsibleId}`).expect(422);
    await api().get(`/employees/${responsibleId}`).expect(200);
  });

  it('totals entries and exits by month, oldest first, leaving adjustments out', async () => {
    await api().get('/stock-movements/monthly').expect(200, []);
    const productId = await createProduct();
    const otherId = await createProduct();
    await move(productId, { type: 'IN', quantity: 30, occurredOn: '2026-10-31' }).expect(201);
    await move(productId, { type: 'OUT', quantity: 5, occurredOn: '2026-11-01' }).expect(201);
    await move(otherId, { type: 'IN', quantity: 12, occurredOn: '2026-11-30' }).expect(201);
    await move(otherId, { type: 'OUT', quantity: 2, occurredOn: '2026-11-30' }).expect(201);
    await move(productId, {
      type: 'ADJUSTMENT',
      quantity: -3,
      occurredOn: '2026-12-01',
      reason: 'Contagem do inventário',
    }).expect(201);

    await api()
      .get('/stock-movements/monthly')
      .expect(200, [
        { month: '2026-10', entries: 30, exits: 0 },
        { month: '2026-11', entries: 12, exits: 7 },
      ]);
  });

  it('keeps only the twelve most recent months', async () => {
    const productId = await createProduct();
    for (let month = 1; month <= 12; month++) {
      const occurredOn = `2025-${String(month).padStart(2, '0')}-15`;
      await move(productId, { type: 'IN', quantity: month, occurredOn }).expect(201);
    }
    await move(productId, { type: 'IN', quantity: 1, occurredOn: '2026-01-15' }).expect(201);

    const response = await api().get('/stock-movements/monthly').expect(200);

    expect(response.body).toHaveLength(12);
    expect(response.body[0]).toEqual({ month: '2025-02', entries: 2, exits: 0 });
    expect(response.body[11]).toEqual({ month: '2026-01', entries: 1, exits: 0 });
  });
});
