import { Client } from 'pg';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const client = new Client({ connectionString: process.env.DATABASE_URL });

let inTransaction = false;

try {
    await client.connect();
    await client.query('BEGIN');
    inTransaction = true;

    await client.query('DROP TABLE IF EXISTS comments');
    await client.query('DROP TABLE IF EXISTS posts');
    await client.query('DROP TABLE IF EXISTS users');

    const schema = readFileSync(resolve('db/schema.sql'), 'utf-8');
    await client.query(schema);

    const seed = readFileSync(resolve('db/seed.sql'), 'utf-8');
    await client.query(seed);

    await client.query('COMMIT');
    console.log('Database reset successful');
} catch (err) {
    if (inTransaction) {
        try {
            await client.query('ROLLBACK');
        } catch (rollbackErr) {
            console.error('Rollback failed:', rollbackErr);
        }
    }
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
} finally {
    await client.end();
}
