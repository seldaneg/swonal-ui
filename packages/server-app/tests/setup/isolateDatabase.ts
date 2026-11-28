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
const packageDir = path.resolve(__dirname, '../..');

function resolveDatabaseUrl(): string | undefined {
  const fromEnv = process.env.DATABASE_URL?.trim();
  if (fromEnv) return fromEnv;
  const serverDir = path.resolve(packageDir, 'src/server');
  const candidates = [
    // The server's own loader, which SWONAL_SKIP_DOTENV=1 turns off.
    ...(process.env.SWONAL_SKIP_DOTENV === '1'
      ? []
      : [
          path.resolve(process.cwd(), '.env'),
          path.resolve(serverDir, '../../../.env'),
          path.resolve(serverDir, '../../../../.env'),
        ]),
    // Prisma Client loads these on its own when DATABASE_URL is unset, whatever SWONAL_SKIP_DOTENV says.
    path.resolve(packageDir, '.env'),
    path.resolve(packageDir, 'prisma', '.env'),
  ];
  for (const envPath of candidates) {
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
  // Prisma resolves a relative SQLite path against the schema's directory, not the cwd.
  const seededDb = path.isAbsolute(rawPath) ? rawPath : path.resolve(packageDir, 'prisma', rawPath);
  if (!fs.existsSync(seededDb)) {
    // Fail closed: never let Prisma open (and create) a database the tests were not isolated from.
    throw new Error(
      `No seeded test database at ${seededDb}. Run ./scripts/ci-local.sh, or seed a temporary one ` +
        'and run the tests against it, from packages/server-app: export DATABASE_URL="file:/tmp/swonal-test/ci-test.db" && ' +
        'npx prisma db push --skip-generate && npx tsx prisma/seed.ts && npm test'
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
