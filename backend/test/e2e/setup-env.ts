// The disposable database of the db-test compose service; the tests service sets its own values.
process.env.DB_HOST ??= '127.0.0.1';
process.env.DB_PORT ??= '3308';
process.env.DB_USER ??= 'root';
process.env.DB_PASSWORD ??= 'test';
process.env.DB_NAME ??= 'inventory_test';
// Brazilian time zone, so a date that shifts by a day fails here and not only for the user.
process.env.TZ = 'America/Sao_Paulo';
