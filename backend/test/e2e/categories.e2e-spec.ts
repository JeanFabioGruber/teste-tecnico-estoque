import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { clearDatabase, startTestApp } from './support/test-app';

const UNKNOWN_ID = '6f0c1d2e-3a4b-4c5d-8e9f-0a1b2c3d4e5f';

describe('categories (e2e)', () => {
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

  it('creates, renames and deletes a category', async () => {
    const created = await api().post('/categories').send({ name: 'Freios' }).expect(201);
    expect(created.body).toEqual({ id: expect.any(String), name: 'Freios' });
    const id: string = created.body.id;

    await api()
      .put(`/categories/${id}`)
      .send({ name: 'Freios e discos' })
      .expect(200)
      .expect(({ body }) => expect(body).toEqual({ id, name: 'Freios e discos' }));
    await api()
      .get(`/categories/${id}`)
      .expect(200)
      .expect(({ body }) => expect(body).toEqual({ id, name: 'Freios e discos' }));

    await api().delete(`/categories/${id}`).expect(204);
    await api().get(`/categories/${id}`).expect(404);
  });

  it('saves a category with the name it already has', async () => {
    const created = await api().post('/categories').send({ name: 'Freios' }).expect(201);

    await api()
      .put(`/categories/${created.body.id}`)
      .send({ name: 'Freios' })
      .expect(200)
      .expect(({ body }) => expect(body.name).toBe('Freios'));
  });

  it('saves the name without the spaces around it', async () => {
    await api()
      .post('/categories')
      .send({ name: '  Filtros  ' })
      .expect(201)
      .expect(({ body }) => expect(body.name).toBe('Filtros'));
  });

  it('refuses a second category with the same name, whatever the case', async () => {
    await api().post('/categories').send({ name: 'Suspensão' }).expect(201);
    await api().post('/categories').send({ name: 'suspensão' }).expect(409);

    const motor = await api().post('/categories').send({ name: 'Motor' }).expect(201);
    await api().put(`/categories/${motor.body.id}`).send({ name: 'SUSPENSÃO' }).expect(409);
  });

  it('refuses a blank or too long name and fields the API does not know', async () => {
    await api().post('/categories').send({}).expect(400);
    await api().post('/categories').send({ name: '   ' }).expect(400);
    await api()
      .post('/categories')
      .send({ name: 'x'.repeat(101) })
      .expect(400);
    await api().post('/categories').send({ name: 'Elétrica', color: 'blue' }).expect(400);
  });

  it('answers not found for a category that does not exist and bad request for an id that is not a uuid', async () => {
    await api().get(`/categories/${UNKNOWN_ID}`).expect(404);
    await api().put(`/categories/${UNKNOWN_ID}`).send({ name: 'Motor' }).expect(404);
    await api().delete(`/categories/${UNKNOWN_ID}`).expect(404);
    await api().get('/categories/not-a-uuid').expect(400);
  });

  it('lists categories by name, one page at a time', async () => {
    for (const name of ['Motor', 'Elétrica', 'Filtros']) {
      await api().post('/categories').send({ name }).expect(201);
    }

    await api()
      .get('/categories?limit=2&offset=0')
      .expect(200)
      .expect(({ body }) => {
        expect(body.total).toBe(3);
        expect(body.items.map((c: { name: string }) => c.name)).toEqual(['Elétrica', 'Filtros']);
      });
    await api()
      .get('/categories?limit=2&offset=2')
      .expect(200)
      .expect(({ body }) =>
        expect(body.items.map((c: { name: string }) => c.name)).toEqual(['Motor']),
      );
    await api().get('/categories?limit=101').expect(400);
    await api().get('/categories?offset=-1').expect(400);
  });
});
