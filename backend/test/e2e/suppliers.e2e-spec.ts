import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { clearDatabase, startTestApp } from './support/test-app';

const UNKNOWN_ID = '6f0c1d2e-3a4b-4c5d-8e9f-0a1b2c3d4e5f';
const NUMERIC_TAX_ID = '11222333000181';
const ALPHANUMERIC_TAX_ID = '12ABC34501DE35';

describe('suppliers (e2e)', () => {
  let app: INestApplication;

  function api() {
    return request(app.getHttpServer());
  }

  beforeAll(async () => {
    app = await startTestApp();
  });

  beforeEach(async () => {
    await clearDatabase(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it('creates, edits and deletes a supplier', async () => {
    const created = await api()
      .post('/suppliers')
      .send({ name: 'Distribuidora Sul', taxId: NUMERIC_TAX_ID })
      .expect(201);
    expect(created.body).toEqual({
      id: expect.any(String),
      name: 'Distribuidora Sul',
      taxId: NUMERIC_TAX_ID,
    });
    const id: string = created.body.id;

    await api()
      .put(`/suppliers/${id}`)
      .send({ name: 'Distribuidora Sul Autopeças', taxId: ALPHANUMERIC_TAX_ID })
      .expect(200)
      .expect(({ body }) =>
        expect(body).toEqual({
          id,
          name: 'Distribuidora Sul Autopeças',
          taxId: ALPHANUMERIC_TAX_ID,
        }),
      );
    await api()
      .get(`/suppliers/${id}`)
      .expect(200)
      .expect(({ body }) => expect(body.taxId).toBe(ALPHANUMERIC_TAX_ID));

    await api().delete(`/suppliers/${id}`).expect(204);
    await api().get(`/suppliers/${id}`).expect(404);
  });

  it('keeps suppliers without a tax id, and an edit without it clears the one saved', async () => {
    await api()
      .post('/suppliers')
      .send({ name: 'Oficina do Bairro' })
      .expect(201)
      .expect(({ body }) => expect(body.taxId).toBeNull());
    const other = await api()
      .post('/suppliers')
      .send({ name: 'Peças Planalto', taxId: NUMERIC_TAX_ID })
      .expect(201);

    await api()
      .put(`/suppliers/${other.body.id}`)
      .send({ name: 'Peças Planalto' })
      .expect(200)
      .expect(({ body }) => expect(body.taxId).toBeNull());
  });

  it('refuses a tax id that is not a valid CNPJ', async () => {
    for (const taxId of ['11222333000180', '11.222.333/0001-81', '12abc34501de35', '']) {
      await api().post('/suppliers').send({ name: 'Fornecedor', taxId }).expect(400);
    }
  });

  it('refuses a tax id already used by another supplier', async () => {
    await api()
      .post('/suppliers')
      .send({ name: 'Distribuidora Sul', taxId: NUMERIC_TAX_ID })
      .expect(201);
    await api()
      .post('/suppliers')
      .send({ name: 'Outra Distribuidora', taxId: NUMERIC_TAX_ID })
      .expect(409);

    const other = await api()
      .post('/suppliers')
      .send({ name: 'Peças Planalto', taxId: ALPHANUMERIC_TAX_ID })
      .expect(201);
    await api()
      .put(`/suppliers/${other.body.id}`)
      .send({ name: 'Peças Planalto', taxId: NUMERIC_TAX_ID })
      .expect(409);
  });

  it('refuses a blank name and fields the API does not know', async () => {
    await api().post('/suppliers').send({ name: '  ' }).expect(400);
    await api()
      .post('/suppliers')
      .send({ name: 'x'.repeat(151) })
      .expect(400);
    await api().post('/suppliers').send({ name: 'Fornecedor', phone: '4799999' }).expect(400);
  });

  it('answers not found for a supplier that does not exist and bad request for an id that is not a uuid', async () => {
    await api().get(`/suppliers/${UNKNOWN_ID}`).expect(404);
    await api().put(`/suppliers/${UNKNOWN_ID}`).send({ name: 'Fornecedor' }).expect(404);
    await api().delete(`/suppliers/${UNKNOWN_ID}`).expect(404);
    await api().get('/suppliers/not-a-uuid').expect(400);
  });

  it('lists suppliers by name', async () => {
    for (const name of ['Rodaforte', 'Auto Elétrica Centro', 'Distribuidora Sul']) {
      await api().post('/suppliers').send({ name }).expect(201);
    }

    await api()
      .get('/suppliers')
      .expect(200)
      .expect(({ body }) => {
        expect(body.total).toBe(3);
        expect(body.items.map((s: { name: string }) => s.name)).toEqual([
          'Auto Elétrica Centro',
          'Distribuidora Sul',
          'Rodaforte',
        ]);
      });
  });
});
