import dotenv from 'dotenv';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterAll } from 'vitest';

// Give each test file its own copy of the seeded SQLite database so files never see each
// other's writes (e.g. the single pending_queued_workout row), whatever order or concurrency they run in.

/**
 * DATABASE_URL as the server and Prisma would see it. This runs before any test imports
 * src/server/index.ts, whose .env loading (same files, same order) would otherwise fill it in
 * afterwards and point the tests at the developer's real database.
 */
function resolveDatabaseUrl(): string | undefined {
  const fromEnv = process.env.DATABASE_URL?.trim();
  if (fromEnv) return fromEnv;
  if (process.env.SWONAL_SKIP_DOTENV === '1') return undefined;
  const serverDir = path.resolve(__dirname, '../../src/server');
  const packageDir = path.resolve(__dirname, '../..');
  for (const envPath of [
    path.resolve(process.cwd(), '.env'),
    path.resolve(serverDir, '../../../.env'),
    path.resolve(serverDir, '../../../../.env'),
    // Prisma also reads these on its own when DATABASE_URL is unset.
    path.resolve(packageDir, '.env'),
    path.resolve(packageDir, 'prisma', '.env'),
  ]) {
    if (!fs.existsSync(envPath)) continue;
    const value = dotenv.parse(fs.readFileSync(envPath)).DATABASE_URL?.trim();
    if (value) return value;
  }
  return undefined;
}

const dbUrl = resolveDatabaseUrl();
if (dbUrl) {
  if (!dbUrl.startsWith('file:')) {
    throw new Error(`Tests only run against a SQLite file: DATABASE_URL, got "${dbUrl}".`);
  }
  const rawPath = dbUrl.slice('file:'.length).split('?')[0];
  const seededDb = path.isAbsolute(rawPath) ? rawPath : path.resolve(process.cwd(), 'prisma', rawPath);
  if (!fs.existsSync(seededDb)) {
    // Fail closed: never let Prisma open (and create) a database the tests were not isolated from.
    throw new Error(
      `No seeded test database at ${seededDb}. Run ./scripts/ci-local.sh, or seed a temporary one: ` +
        'DATABASE_URL="file:/tmp/swonal-test/ci-test.db" npx prisma db push && npx tsx prisma/seed.ts'
    );
  }
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'swonal-test-db-'));
  const fileDb = path.join(tempDir, path.basename(seededDb));
  fs.copyFileSync(seededDb, fileDb);
  // Set explicitly, so neither the server's .env loader nor Prisma's falls back to a .env value.
  process.env.DATABASE_URL = `file:${fileDb}`;
  afterAll(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });
}
