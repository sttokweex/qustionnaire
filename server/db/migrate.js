import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sequelize from './connection.js';

export async function migrate(database = sequelize) {
  const directory = new URL('./migrations/', import.meta.url);
  const files = (await readdir(directory))
    .filter((file) => file.endsWith('.sql'))
    .sort();
  await database.transaction(async (transaction) => {
    await database.query('SELECT pg_advisory_xact_lock(81073521)', {
      transaction,
    });
    await database.query(
      'CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())',
      { transaction },
    );
    const [applied] = await database.query(
      'SELECT name FROM schema_migrations',
      { transaction },
    );
    const names = new Set(applied.map((row) => row.name));
    for (const file of files) {
      if (names.has(file)) continue;
      await database.query(await readFile(new URL(file, directory), 'utf8'), {
        transaction,
      });
      await database.query('INSERT INTO schema_migrations (name) VALUES ($1)', {
        bind: [file],
        transaction,
      });
      console.log(`Applied ${file}`);
    }
  });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    await migrate();
  } catch (error) {
    console.error('Migration failed; no changes committed:', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}
