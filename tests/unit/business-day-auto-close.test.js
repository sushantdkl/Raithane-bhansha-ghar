import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PosDatabase } from '../../lib/db/index.js';
import { getNepaliDateString } from '../../lib/time-utils.js';
import { businessDayContext, openBusinessDay } from '../../lib/business-days.js';

const actor = { id: 1, full_name: 'Admin One', role: 'admin' };
const yesterday = (() => {
  const date = new Date(`${getNepaliDateString()}T12:00:00+05:45`);
  date.setUTCDate(date.getUTCDate() - 1);
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kathmandu' }).format(date);
})();

async function withDb(run) {
  const dbPath = path.join(os.tmpdir(), `business-day-auto-close-${process.pid}-${Date.now()}-${Math.random()}.db`);
  const db = new PosDatabase(dbPath);
  try { await run(db); }
  finally {
    try { db.close(); } catch { /* already closed */ }
    for (const suffix of ['', '-shm', '-wal']) {
      try { fs.unlinkSync(`${dbPath}${suffix}`); } catch { /* already gone */ }
    }
  }
}

test('a stale day remains open until staff enter a physical cash count', async () => withDb(async (db) => {
  const opened = await openBusinessDay(db, { business_date: yesterday, opening_cash: 500 }, actor);
  const context = await businessDayContext(db);
  assert.equal(context.current.id, opened.id);
  assert.equal(context.current.status, 'open');
  assert.equal(context.current.isStale, true);
  assert.equal(context.current.counted_cash, null);
  assert.ok(context.activeSession);
  const autoCloseAudit = await db.get(`SELECT id FROM business_day_audit WHERE business_day_id=? AND action='business_day_auto_closed'`, [opened.id]);
  assert.equal(autoCloseAudit, undefined);
}));
