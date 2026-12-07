import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSuppliers1796515300000 implements MigrationInterface {
  name = 'CreateSuppliers1796515300000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE suppliers (
        id CHAR(36) NOT NULL,
        name VARCHAR(150) NOT NULL,
        tax_id CHAR(14) NULL,
        PRIMARY KEY (id),
        UNIQUE KEY uq_suppliers_tax_id (tax_id),
        KEY idx_suppliers_name (name)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE suppliers');
  }
}
