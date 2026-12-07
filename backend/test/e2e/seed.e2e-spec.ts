import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { MIGRATIONS } from '../../src/database/migrations';
import { startTestApp } from './support/test-app';

interface ProductSummary {
  sku: string;
  balance: number;
  belowMinimum: boolean;
}

describe('sample data (e2e)', () => {
  let app: INestApplication;

  function api() {
    return request(app.getHttpServer());
  }

  beforeAll(async () => {
    app = await startTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('fills a new database with a parts store that follows the stock rules', async () => {
    const response = await api().get('/products?limit=100').expect(200);
    const products: ProductSummary[] = response.body.items;

    expect(response.body.total).toBe(9);
    expect(products.every((product) => product.balance >= 0)).toBe(true);
    expect(products.filter((product) => product.belowMinimum)).toHaveLength(5);
    expect(products.find((product) => product.sku === 'FRE-001')).toEqual(
      expect.objectContaining({ balance: 8, belowMinimum: true }),
    );
    await api()
      .get('/categories')
      .expect(({ body }) => expect(body.total).toBe(5));
    await api()
      .get('/suppliers')
      .expect(({ body }) => expect(body.total).toBe(3));
    await api()
      .get('/employees')
      .expect(({ body }) => expect(body.total).toBe(3));
  });

  it('takes every migration down and up again', async () => {
    const dataSource = app.get(DataSource);
    for (let index = 0; index < MIGRATIONS.length; index++) {
      await dataSource.undoLastMigration();
    }
    expect(await dataSource.query("SHOW TABLES LIKE 'products'")).toHaveLength(0);

    await dataSource.runMigrations();

    await api()
      .get('/products')
      .expect(({ body }) => expect(body.total).toBe(9));
  });
});
