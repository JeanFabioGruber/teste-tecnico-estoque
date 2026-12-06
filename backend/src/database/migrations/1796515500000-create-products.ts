import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateProducts1796515500000 implements MigrationInterface {
  name = 'CreateProducts1796515500000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE products (
        id CHAR(36) NOT NULL,
        sku VARCHAR(40) NOT NULL,
        name VARCHAR(150) NOT NULL,
        category_id CHAR(36) NOT NULL,
        cost_price_cents INT UNSIGNED NOT NULL,
        sale_price_cents INT UNSIGNED NOT NULL,
        min_stock INT UNSIGNED NOT NULL,
        active BOOLEAN NOT NULL DEFAULT TRUE,
        PRIMARY KEY (id),
        UNIQUE KEY uq_products_sku (sku),
        KEY idx_products_name (name),
        CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories (id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE products');
  }
}
