import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { clearDatabase, startTestApp } from './support/test-app';

const UNKNOWN_ID = '6f0c1d2e-3a4b-4c5d-8e9f-0a1b2c3d4e5f';

describe('products (e2e)', () => {
  let app: INestApplication;
  let categoryId: string;

  function api() {
    return request(app.getHttpServer());
  }

  function newProduct(overrides: Record<string, unknown> = {}) {
    return {
      sku: 'FRE-001',
      name: 'Pastilha de freio dianteira',
      categoryId,
      costPriceCents: 6890,
      salePriceCents: 11990,
      minStock: 10,
      ...overrides,
    };
  }

  beforeAll(async () => {
    app = await startTestApp();
  });

  beforeEach(async () => {
    await clearDatabase(app);
    const category = await api().post('/categories').send({ name: 'Freios' }).expect(201);
    categoryId = category.body.id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('creates, edits and deletes a product', async () => {
    const created = await api().post('/products').send(newProduct()).expect(201);
    expect(created.body).toEqual({
      id: expect.any(String),
      sku: 'FRE-001',
      name: 'Pastilha de freio dianteira',
      category: { id: categoryId, name: 'Freios' },
      costPriceCents: 6890,
      salePriceCents: 11990,
      minStock: 10,
      active: true,
      balance: 0,
      belowMinimum: true,
    });
    const id: string = created.body.id;

    await api()
      .put(`/products/${id}`)
      .send(newProduct({ name: 'Pastilha de freio cerâmica', salePriceCents: 12990, active: true }))
      .expect(200)
      .expect(({ body }) =>
        expect(body).toEqual(
          expect.objectContaining({ name: 'Pastilha de freio cerâmica', salePriceCents: 12990 }),
        ),
      );
    await api()
      .get(`/products/${id}`)
      .expect(200)
      .expect(({ body }) => expect(body.name).toBe('Pastilha de freio cerâmica'));

    await api().delete(`/products/${id}`).expect(204);
    await api().get(`/products/${id}`).expect(404);
  });

  it('deactivates a product and activates it again', async () => {
    const created = await api().post('/products').send(newProduct()).expect(201);
    const id: string = created.body.id;

    await api()
      .put(`/products/${id}`)
      .send(newProduct({ active: false }))
      .expect(200)
      .expect(({ body }) => expect(body.active).toBe(false));
    await api()
      .get(`/products/${id}`)
      .expect(200)
      .expect(({ body }) => expect(body.active).toBe(false));
    await api()
      .put(`/products/${id}`)
      .send(newProduct({ active: true }))
      .expect(200)
      .expect(({ body }) => expect(body.active).toBe(true));
  });

  it('refuses a second product with the same SKU, whatever the case', async () => {
    await api().post('/products').send(newProduct()).expect(201);
    await api()
      .post('/products')
      .send(newProduct({ sku: 'fre-001', name: 'Outra pastilha' }))
      .expect(409);

    const other = await api()
      .post('/products')
      .send(newProduct({ sku: 'FRE-002', name: 'Disco de freio ventilado' }))
      .expect(201);
    await api()
      .put(`/products/${other.body.id}`)
      .send(newProduct({ sku: 'FRE-001', active: true }))
      .expect(409);
  });

  it('answers not found for a category that does not exist', async () => {
    await api()
      .post('/products')
      .send(newProduct({ categoryId: UNKNOWN_ID }))
      .expect(404);

    const created = await api().post('/products').send(newProduct()).expect(201);
    await api()
      .put(`/products/${created.body.id}`)
      .send(newProduct({ categoryId: UNKNOWN_ID, active: true }))
      .expect(404);
  });

  it('refuses invalid fields and fields the API does not know', async () => {
    const invalid = [
      { sku: '  ' },
      { name: 'x'.repeat(151) },
      { categoryId: 'freios' },
      { costPriceCents: -1 },
      { salePriceCents: 119.9 },
      { salePriceCents: 4294967296 },
      { minStock: -1 },
      { color: 'preto' },
    ];
    for (const overrides of invalid) {
      await api().post('/products').send(newProduct(overrides)).expect(400);
    }

    const created = await api().post('/products').send(newProduct()).expect(201);
    await api().put(`/products/${created.body.id}`).send(newProduct()).expect(400);
  });

  it('answers not found for a product that does not exist and bad request for an id that is not a uuid', async () => {
    await api().get(`/products/${UNKNOWN_ID}`).expect(404);
    await api()
      .put(`/products/${UNKNOWN_ID}`)
      .send(newProduct({ active: true }))
      .expect(404);
    await api().delete(`/products/${UNKNOWN_ID}`).expect(404);
    await api().get('/products/not-a-uuid').expect(400);
  });

  it('lists products by name with their category, one page at a time', async () => {
    await api()
      .post('/products')
      .send(newProduct({ sku: 'FRE-002', name: 'Disco de freio ventilado' }))
      .expect(201);
    await api().post('/products').send(newProduct()).expect(201);
    await api()
      .post('/products')
      .send(newProduct({ sku: 'FRE-003', name: 'Fluido de freio DOT 4' }))
      .expect(201);

    await api()
      .get('/products?limit=2&offset=0')
      .expect(200)
      .expect(({ body }) => {
        expect(body.total).toBe(3);
        expect(body.items.map((p: { name: string }) => p.name)).toEqual([
          'Disco de freio ventilado',
          'Fluido de freio DOT 4',
        ]);
        expect(body.items[0].category).toEqual({ id: categoryId, name: 'Freios' });
      });
    await api()
      .get('/products?limit=2&offset=2')
      .expect(200)
      .expect(({ body }) =>
        expect(body.items.map((p: { name: string }) => p.name)).toEqual([
          'Pastilha de freio dianteira',
        ]),
      );
  });

  it('exports every product with its balance as a CSV file', async () => {
    const employee = await api().post('/employees').send({ name: 'Ana Souza' }).expect(201);
    const pads = await api().post('/products').send(newProduct()).expect(201);
    await api()
      .post('/products')
      .send(newProduct({ sku: 'FRE-002', name: 'Disco de freio', minStock: 0 }))
      .expect(201);
    await api()
      .post(`/products/${pads.body.id}/movements`)
      .send({ type: 'IN', quantity: 12, occurredOn: '2026-12-06', responsibleId: employee.body.id })
      .expect(201);

    const response = await api().get('/exports/products.csv').expect(200);

    expect(response.headers['content-type']).toBe('text/csv; charset=utf-8');
    expect(response.headers['content-disposition']).toBe('attachment; filename="produtos.csv"');
    expect(response.text.split('\r\n').slice(1)).toEqual([
      'FRE-002;Disco de freio;Freios;68,90;119,90;0;0;Não;Sim',
      'FRE-001;Pastilha de freio dianteira;Freios;68,90;119,90;10;12;Não;Sim',
      '',
    ]);
  });

  it('refuses to delete a category that still has products', async () => {
    await api().post('/products').send(newProduct()).expect(201);

    await api().delete(`/categories/${categoryId}`).expect(422);
    await api().get(`/categories/${categoryId}`).expect(200);
  });

  it('values the stock at cost price times balance', async () => {
    await api().get('/products/stock-value').expect(200, { totalCostCents: 0 });
    const employee = await api().post('/employees').send({ name: 'Ana Souza' }).expect(201);
    const pads = await api().post('/products').send(newProduct()).expect(201);
    const discs = await api()
      .post('/products')
      .send(newProduct({ sku: 'FRE-002', name: 'Disco de freio', costPriceCents: 15000 }))
      .expect(201);
    await api()
      .post('/products')
      .send(newProduct({ sku: 'FRE-003' }))
      .expect(201);
    const movements: [string, string, number][] = [
      [pads.body.id, 'IN', 10],
      [pads.body.id, 'OUT', 4],
      [discs.body.id, 'IN', 3],
    ];
    for (const [productId, type, quantity] of movements) {
      await api()
        .post(`/products/${productId}/movements`)
        .send({ type, quantity, occurredOn: '2026-12-06', responsibleId: employee.body.id })
        .expect(201);
    }

    await api()
      .get('/products/stock-value')
      .expect(200, { totalCostCents: 6 * 6890 + 3 * 15000 });
  });
});
