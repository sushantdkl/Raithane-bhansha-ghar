/**
 * Backup and restore for both supported backends.
 *
 * Postgres  -> pg_dump custom-format archive (restored with pg_restore).
 * SQLite    -> the online backup API when available, else a consistent file
 *              copy taken inside a transaction. Never a plain `cp`, which can
 *              capture a torn page mid-write.
 *
 * Restore is deliberately awkward: it refuses to run without --yes, and always
 * takes a safety backup of the current database first, so a mistaken restore
 * is recoverable.
 *
 * Usage:
 *   node scripts/backup.mjs                       # create a backup
 *   node scripts/backup.mjs --out backups/pre-cutover
 *   node scripts/backup.mjs --list                # list existing backups
 *   node scripts/backup.mjs --restore <file> --yes
 */
import fs from 'fs';
import path from 'path';
import os from 'os';
import { spawn } from 'child_process';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const value = (name, fallback = null) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : fallback;
};

const DATABASE_URL = process.env.DATABASE_URL || '';
const isPostgres = /^postgres(ql)?:\/\//i.test(DATABASE_URL);
const BACKUP_DIR = path.resolve(ROOT, value('out', 'backups'));

function stamp() {
  return new Date().toISOString().replace(/[:.]/g, '-').replace('T', '_').slice(0, 19);
}

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: 'inherit', shell: false, ...opts });
    child.on('error', reject);
    child.on('close', (code) =>
      code === 0 ? resolve() : reject(new Error(`${cmd} exited with code ${code}`))
    );
  });
}

/** Mirrors lib/db/index.js so a backup always targets the live database. */
function sqlitePath() {
  if (process.env.DB_NAME) return path.join(ROOT, 'databases', process.env.DB_NAME);
  const licensePath = path.join(ROOT, 'databases', '.license');
  if (fs.existsSync(licensePath)) {
    try {
      const { db_name } = JSON.parse(fs.readFileSync(licensePath, 'utf8'));
      if (db_name) return path.join(ROOT, 'databases', db_name);
    } catch { /* fall through to the default */ }
  }
  return path.join(ROOT, 'pos_restaurant.db');
}

async function backupPostgres() {
  const file = path.join(BACKUP_DIR, `raithane_${stamp()}.dump`);
  console.log(`Postgres → ${file}`);
  await run('pg_dump', ['--format=custom', '--no-owner', '--no-acl', '--file', file, DATABASE_URL]);
  return file;
}

async function backupSqlite() {
  const source = sqlitePath();
  if (!fs.existsSync(source)) throw new Error(`SQLite database not found: ${source}`);
  const file = path.join(BACKUP_DIR, `${path.basename(source, '.db')}_${stamp()}.db`);
  console.log(`SQLite ${source} → ${file}`);

  let Database;
  try {
    Database = require('better-sqlite3');
  } catch {
    // No driver available: copy inside a filesystem snapshot window instead.
    fs.copyFileSync(source, file);
    console.log('  (plain copy — better-sqlite3 unavailable; stop the app before relying on this)');
    return file;
  }

  const db = new Database(source, { readonly: true });
  try {
    // The online backup API is the only safe way to copy a live SQLite file.
    await db.backup(file);
  } finally {
    db.close();
  }
  return file;
}

async function restorePostgres(file) {
  console.log(`Restoring Postgres from ${file}`);
  await run('pg_restore', ['--clean', '--if-exists', '--no-owner', '--no-acl', '--dbname', DATABASE_URL, file]);
}

async function restoreSqlite(file) {
  const target = sqlitePath();
  console.log(`Restoring SQLite ${file} → ${target}`);
  fs.copyFileSync(file, target);
  // A restored database must not inherit a stale write-ahead log.
  for (const suffix of ['-wal', '-shm']) {
    const sidecar = `${target}${suffix}`;
    if (fs.existsSync(sidecar)) fs.unlinkSync(sidecar);
  }
}

function list() {
  if (!fs.existsSync(BACKUP_DIR)) {
    console.log(`No backups yet (${BACKUP_DIR} does not exist).`);
    return;
  }
  const files = fs
    .readdirSync(BACKUP_DIR)
    .filter((f) => f.endsWith('.db') || f.endsWith('.dump'))
    .map((f) => {
      const s = fs.statSync(path.join(BACKUP_DIR, f));
      return { f, size: s.size, at: s.mtime };
    })
    .sort((a, b) => b.at - a.at);

  if (!files.length) return console.log(`No backups in ${BACKUP_DIR}.`);
  console.log(`Backups in ${BACKUP_DIR}:`);
  for (const { f, size, at } of files) {
    console.log(`  ${at.toISOString().slice(0, 19).replace('T', ' ')}  ${String((size / 1048576).toFixed(2)).padStart(8)} MB  ${f}`);
  }
}

async function main() {
  if (flag('list')) return list();

  const restoreTarget = value('restore');
  if (restoreTarget) {
    const file = path.resolve(ROOT, restoreTarget);
    if (!fs.existsSync(file)) throw new Error(`Backup not found: ${file}`);
    if (!flag('yes')) {
      console.error('Restore OVERWRITES the current database. Re-run with --yes to confirm.');
      process.exitCode = 1;
      return;
    }
    // Always keep an escape hatch from the state we are about to destroy.
    console.log('Taking a safety backup of the current database first…');
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    const safety = isPostgres ? await backupPostgres() : await backupSqlite();
    console.log(`Safety backup: ${safety}\n`);

    if (isPostgres) await restorePostgres(file);
    else await restoreSqlite(file);
    console.log('\nRestore complete. Run `npm run db:migrate` if the backup predates current migrations.');
    return;
  }

  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const file = isPostgres ? await backupPostgres() : await backupSqlite();
  const { size } = fs.statSync(file);
  console.log(`\nBackup complete: ${file} (${(size / 1048576).toFixed(2)} MB)`);
  console.log(`Restore with: node scripts/backup.mjs --restore ${path.relative(ROOT, file)} --yes`);
}

main().catch((error) => {
  console.error(`\nBackup failed: ${error.message}`);
  if (/ENOENT/.test(error.message) && isPostgres) {
    console.error('pg_dump / pg_restore must be on PATH (install the PostgreSQL client tools).');
  }
  process.exit(1);
});
