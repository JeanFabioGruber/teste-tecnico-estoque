import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateStockMovements1796515600000 implements MigrationInterface {
  name = 'CreateStockMovements1796515600000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE stock_movements (
        id CHAR(36) NOT NULL,
        product_id CHAR(36) NOT NULL,
        type ENUM('IN', 'OUT', 'ADJUSTMENT') NOT NULL,
        quantity INT NOT NULL,
        occurred_on DATE NOT NULL,
        responsible_id CHAR(36) NOT NULL,
        reason VARCHAR(255) NULL,
        supplier_id CHAR(36) NULL,
        created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        PRIMARY KEY (id),
        KEY idx_stock_movements_product_date (product_id, occurred_on, created_at),
        CONSTRAINT fk_stock_movements_product FOREIGN KEY (product_id) REFERENCES products (id),
        CONSTRAINT fk_stock_movements_responsible FOREIGN KEY (responsible_id) REFERENCES employees (id),
        CONSTRAINT fk_stock_movements_supplier FOREIGN KEY (supplier_id) REFERENCES suppliers (id),
        CONSTRAINT chk_stock_movements_quantity
          CHECK (quantity > 0 OR (type = 'ADJUSTMENT' AND quantity <> 0)),
        CONSTRAINT chk_stock_movements_reason CHECK (type <> 'ADJUSTMENT' OR reason IS NOT NULL),
        CONSTRAINT chk_stock_movements_supplier CHECK (type = 'IN' OR supplier_id IS NULL)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE stock_movements');
  }
}
