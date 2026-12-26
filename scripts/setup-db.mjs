#!/usr/bin/env node
/**
 * CodeArish — Automatic Supabase / PostgreSQL Database Setup
 *
 * Usage:
 *   npm run db:setup          -> Creates full schema (tables, RLS, triggers, RPCs, Storage, Realtime) + starter seed data
 *   npm run db:setup:empty    -> Creates full schema ONLY (zero demo content — blank production LMS)
 *   npm run db:seed           -> Runs idempotent starter seed data only
 *
 * Reads DATABASE_URL (or SUPABASE_DB_URL) from process.env, .env.local, or .env.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const MIGRATIONS_DIR = path.join(ROOT, 'supabase', 'migrations');
const SEED_FILE = path.join(ROOT, 'supabase', 'seed.sql');

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.join(ROOT, '.env.local'));
loadEnvFile(path.join(ROOT, '.env'));

const args = new Set(process.argv.slice(2));
const noSeed = args.has('--no-seed');
const seedOnly = args.has('--seed-only');
const dbUrl = process.env.DATABASE_URL || process.env.SUPABASE_DB_URL;

if (!dbUrl) {
  console.error('\n❌ DATABASE_URL is missing!\n');
  console.error('Add your new Supabase Postgres connection string to .env.local:');
  console.error('  DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"\n');
  console.error('Find it in: Supabase Dashboard -> Connect -> Session pooler (or Direct connection).\n');
  console.error('Alternative (no CLI needed): paste supabase/full_setup.sql into Supabase SQL Editor and click Run.\n');
  process.exit(1);
}

const client = new pg.Client({
  connectionString: dbUrl,
  ssl: dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1') ? false : { rejectUnauthorized: false },
});

async function run() {
  console.log('🔌 Connecting to Supabase PostgreSQL...');
  await client.connect();
  console.log('✅ Connected!\n');

  if (!seedOnly) {
    await client.query(`
      CREATE TABLE IF NOT EXISTS public._codearish_schema_migrations (
        filename text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT now()
      );
    `);

    const { rows: appliedRows } = await client.query(
      'SELECT filename FROM public._codearish_schema_migrations'
    );
    const applied = new Set(appliedRows.map((r) => r.filename));

    const files = fs
      .readdirSync(MIGRATIONS_DIR)
      .filter((f) => f.endsWith('.sql'))
      .sort();

    console.log(`📦 Applying ${files.length} schema migrations...`);
    for (const file of files) {
      if (applied.has(file)) {
        console.log(`  ⏭️  Already applied: ${file}`);
        continue;
      }
      const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
      try {
        await client.query('BEGIN');
        await client.query(sql);
        await client.query(
          'INSERT INTO public._codearish_schema_migrations (filename) VALUES ($1) ON CONFLICT DO NOTHING',
          [file]
        );
        await client.query('COMMIT');
        console.log(`  ✅ Applied: ${file}`);
      } catch (err) {
        await client.query('ROLLBACK');
        console.error(`\n❌ Failed on migration ${file}:`);
        console.error(err.message);
        throw err;
      }
    }
    console.log('\n🎉 All tables, RLS policies, triggers, RPCs, Storage bucket, and Realtime are ready!\n');
  }

  if (!noSeed) {
    console.log('🌱 Running idempotent starter curriculum seed (supabase/seed.sql)...');
    const seedSql = fs.readFileSync(SEED_FILE, 'utf8');
    await client.query('BEGIN');
    try {
      await client.query(seedSql);
      await client.query('COMMIT');
      console.log('✅ Seed complete (3 starter tracks, 12 lessons, 12 challenges, 18 videos, 18 quiz questions).\n');
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('\n❌ Seed failed:', err.message);
      throw err;
    }
  } else {
    console.log('ℹ️  Skipped starter seed (--no-seed). Your database schema is 100% clean and ready!\n');
  }
}

run()
  .catch(() => {
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.end().catch(() => {});
  });
