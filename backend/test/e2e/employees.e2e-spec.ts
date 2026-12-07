import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { clearDatabase, startTestApp } from './support/test-app';

const UNKNOWN_ID = '6f0c1d2e-3a4b-4c5d-8e9f-0a1b2c3d4e5f';

describe('employees (e2e)', () => {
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

  it('creates, renames and deletes an employee', async () => {
    const created = await api().post('/employees').send({ name: 'Ana Souza' }).expect(201);
    expect(created.body).toEqual({ id: expect.any(String), name: 'Ana Souza' });
    const id: string = created.body.id;

    await api()
      .put(`/employees/${id}`)
      .send({ name: 'Ana Souza Lima' })
      .expect(200)
      .expect(({ body }) => expect(body).toEqual({ id, name: 'Ana Souza Lima' }));
    await api()
      .get(`/employees/${id}`)
      .expect(200)
      .expect(({ body }) => expect(body).toEqual({ id, name: 'Ana Souza Lima' }));

    await api().delete(`/employees/${id}`).expect(204);
    await api().get(`/employees/${id}`).expect(404);
  });

  it('saves an employee with the name it already has', async () => {
    const created = await api().post('/employees').send({ name: 'Ana Souza' }).expect(201);

    await api()
      .put(`/employees/${created.body.id}`)
      .send({ name: 'Ana Souza' })
      .expect(200)
      .expect(({ body }) => expect(body.name).toBe('Ana Souza'));
  });

  it('saves the name without the spaces around it', async () => {
    await api()
      .post('/employees')
      .send({ name: '  Bruno Lima  ' })
      .expect(201)
      .expect(({ body }) => expect(body.name).toBe('Bruno Lima'));
  });

  it('refuses a second employee with the same name, whatever the case', async () => {
    await api().post('/employees').send({ name: 'Carla Mendes' }).expect(201);
    await api().post('/employees').send({ name: 'carla mendes' }).expect(409);

    const bruno = await api().post('/employees').send({ name: 'Bruno Lima' }).expect(201);
    await api().put(`/employees/${bruno.body.id}`).send({ name: 'CARLA MENDES' }).expect(409);
  });

  it('refuses a blank or too long name and fields the API does not know', async () => {
    await api().post('/employees').send({}).expect(400);
    await api().post('/employees').send({ name: '   ' }).expect(400);
    await api()
      .post('/employees')
      .send({ name: 'x'.repeat(101) })
      .expect(400);
    await api().post('/employees').send({ name: 'Ana Souza', role: 'Balcão' }).expect(400);
  });

  it('answers not found for an employee that does not exist and bad request for an id that is not a uuid', async () => {
    await api().get(`/employees/${UNKNOWN_ID}`).expect(404);
    await api().put(`/employees/${UNKNOWN_ID}`).send({ name: 'Ana Souza' }).expect(404);
    await api().delete(`/employees/${UNKNOWN_ID}`).expect(404);
    await api().get('/employees/not-a-uuid').expect(400);
  });

  it('lists employees by name, one page at a time', async () => {
    for (const name of ['Carla Mendes', 'Ana Souza', 'Bruno Lima']) {
      await api().post('/employees').send({ name }).expect(201);
    }

    await api()
      .get('/employees?limit=2&offset=0')
      .expect(200)
      .expect(({ body }) => {
        expect(body.total).toBe(3);
        expect(body.items.map((e: { name: string }) => e.name)).toEqual([
          'Ana Souza',
          'Bruno Lima',
        ]);
      });
    await api()
      .get('/employees?limit=2&offset=2')
      .expect(200)
      .expect(({ body }) =>
        expect(body.items.map((e: { name: string }) => e.name)).toEqual(['Carla Mendes']),
      );
    await api().get('/employees?limit=101').expect(400);
    await api().get('/employees?offset=-1').expect(400);
  });
});
