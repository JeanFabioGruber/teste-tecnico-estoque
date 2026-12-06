import { DataSourceOptions } from 'typeorm';
import { CategoryEntity } from '../categories/entities/category.entity';
import { EmployeeEntity } from '../employees/entities/employee.entity';
import { ProductEntity } from '../products/entities/product.entity';
import { SupplierEntity } from '../suppliers/entities/supplier.entity';
import { MIGRATIONS } from './migrations';

export function buildDatabaseOptions(read: (key: string) => string | undefined): DataSourceOptions {
  return {
    type: 'mysql',
    host: readRequired(read, 'DB_HOST'),
    port: Number(readRequired(read, 'DB_PORT')),
    username: readRequired(read, 'DB_USER'),
    password: read('DB_PASSWORD') ?? '',
    database: readRequired(read, 'DB_NAME'),
    timezone: 'Z',
    // MySQL 9 signs in with caching_sha2_password, which needs the server key without TLS; the
    // database is reached only inside the compose network.
    extra: { allowPublicKeyRetrieval: true },
    entities: [CategoryEntity, SupplierEntity, EmployeeEntity, ProductEntity],
    migrations: MIGRATIONS,
    synchronize: false,
  };
}

function readRequired(read: (key: string) => string | undefined, key: string): string {
  const value = read(key);
  if (!value) {
    throw new Error(`Missing environment variable ${key}`);
  }
  return value;
}
