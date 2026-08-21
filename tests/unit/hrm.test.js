import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PosDatabase } from '../../lib/db/index.js';
import {
  attendanceForDate,
  deleteDepartment,
  deleteDesignation,
  ensureHrmSchema,
  listDepartments,
  listDesignations,
  listHolidays,
  saveAttendance,
  saveDepartment,
  saveDesignation,
  saveHoliday,
  setDepartmentActive,
  setDesignationActive,
  validateStaffAssignment,
} from '../../lib/hrm.js';
import { getPerformance } from '../../lib/payroll.js';

const dbPath = path.join(os.tmpdir(), `hrm-test-${process.pid}-${Date.now()}.db`);
const db = new PosDatabase(dbPath);
let employeeId;
let departmentId;
let designationId;

test.after(() => {
  try { db.close(); } catch { /* already closed */ }
  for (const suffix of ['', '-shm', '-wal']) {
    try { fs.unlinkSync(`${dbPath}${suffix}`); } catch { /* already gone */ }
  }
});

test('HRM schema extends existing users without replacing their identity', async () => {
  await ensureHrmSchema(db);
  const employee = await db.get(`SELECT id, username FROM users WHERE role <> 'admin' ORDER BY id LIMIT 1`);
  employeeId = employee.id;
  assert.ok(employeeId);
  const columns = await db.all(`PRAGMA table_info(users)`);
  assert.ok(columns.some((column) => column.name === 'department_id'));
  assert.ok(columns.some((column) => column.name === 'designation_id'));
});

test('departments and designations retain staff assignment counts', async () => {
  const department = await saveDepartment(db, { name: 'Restaurant Operations', code: 'OPS' });
  departmentId = department.id;
  const designation = await saveDesignation(db, { name: 'Head Waiter', code: 'HW', department_id: departmentId });
  designationId = designation.id;

  const assignment = await validateStaffAssignment(db, departmentId, designationId);
  await db.run(`UPDATE users SET department_id=?, designation_id=? WHERE id=?`, [assignment.departmentId, assignment.designationId, employeeId]);

  const departments = await listDepartments(db);
  const designations = await listDesignations(db);
  assert.equal(Number(departments.find((row) => Number(row.id) === Number(departmentId)).staff_count), 1);
  assert.equal(Number(designations.find((row) => Number(row.id) === Number(designationId)).staff_count), 1);
});

test('designations require a department', async () => {
  await assert.rejects(
    () => saveDesignation(db, { name: 'Floating Role' }),
    /choose a department/i
  );
});

test('existing inactive assignments remain editable but cannot be newly assigned', async () => {
  await setDesignationActive(db, designationId, false);
  await setDepartmentActive(db, departmentId, false);
  const kept = await validateStaffAssignment(db, departmentId, designationId, {
    departmentId,
    designationId,
  });
  assert.equal(Number(kept.designationId), Number(designationId));
  await assert.rejects(
    () => validateStaffAssignment(db, departmentId, designationId),
    /active designation/i
  );
  await setDepartmentActive(db, departmentId, true);
  await setDesignationActive(db, designationId, true);
});

test('attendance upserts one auditable record per staff member and date', async () => {
  const date = '2026-08-21';
  await saveAttendance(db, { employee_id: employeeId, attendance_date: date, status: 'present', check_in: '09:00' }, 1);
  await saveAttendance(db, { employee_id: employeeId, attendance_date: date, status: 'half_day', check_in: '09:00', check_out: '13:00' }, 1);

  const records = await db.all(`SELECT * FROM hr_attendance WHERE employee_id=? AND attendance_date=?`, [employeeId, date]);
  assert.equal(records.length, 1);
  assert.equal(records[0].status, 'half_day');

  const day = await attendanceForDate(db, date);
  assert.equal(day.summary.half_day, 1);
  assert.equal(day.rows.find((row) => Number(row.employee_id) === Number(employeeId)).designation_name, 'Head Waiter');
});

test('staff performance uses real attendance records', async () => {
  await db.run(`CREATE TABLE IF NOT EXISTS wastage_log (id INTEGER PRIMARY KEY AUTOINCREMENT, employee_id INTEGER, total_cost REAL)`);
  const rows = await getPerformance(db);
  const employee = rows.find((row) => Number(row.id) === Number(employeeId));
  assert.equal(employee.half_days, 1);
  assert.equal(employee.attendance_rate, 50);
});

test('unmarked attendance clears a previously saved record', async () => {
  const date = '2026-08-21';
  await saveAttendance(db, { employee_id: employeeId, attendance_date: date, status: '' }, 1);
  const record = await db.get(`SELECT id FROM hr_attendance WHERE employee_id=? AND attendance_date=?`, [employeeId, date]);
  assert.equal(record, undefined);
});

test('in-use master data cannot be deleted, while unused records can', async () => {
  await assert.rejects(() => deleteDesignation(db, designationId), /in use/i);
  await assert.rejects(() => deleteDepartment(db, departmentId), /in use/i);
  const spareDepartment = await saveDepartment(db, { name: 'Temporary Department' });
  const spareDesignation = await saveDesignation(db, { name: 'Temporary Role', department_id: spareDepartment.id });
  await deleteDesignation(db, spareDesignation.id);
  await deleteDepartment(db, spareDepartment.id);
  assert.equal(await db.get(`SELECT id FROM hr_departments WHERE id=?`, [spareDepartment.id]), undefined);
});

test('holiday dates are unique and preserve recurring status', async () => {
  await saveHoliday(db, { name: 'Dashain', holiday_date: '2026-10-21', is_recurring: true }, 1);
  const rows = await listHolidays(db);
  assert.equal(rows[0].name, 'Dashain');
  assert.equal(Number(rows[0].is_recurring), 1);
  await assert.rejects(
    () => saveHoliday(db, { name: 'Duplicate', holiday_date: '2026-10-21' }, 1),
    /already exists/i
  );
});
