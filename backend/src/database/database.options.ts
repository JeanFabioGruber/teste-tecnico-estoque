import { DataSourceOptions } from 'typeorm';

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
    entities: [],
    migrations: [],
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
