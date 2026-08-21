import { ensureColumn, serialPkSql } from './db/schema-helpers.js';
import { ensureSqliteTable } from './db/ensure-sqlite-table.js';
import { nepalDateString } from './report-dates.js';

const ATTENDANCE_STATUSES = new Set(['present', 'absent', 'leave', 'half_day']);

function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}

const text = (value, max = 200) => String(value || '').trim().slice(0, max);
const nullableId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

export async function ensureHrmSchema(db) {
  if (db.driver === 'postgres') {
    const row = await db.get(`SELECT to_regclass('public.hr_departments') AS departments,
      to_regclass('public.hr_attendance') AS attendance,
      to_regclass('public.hr_holidays') AS holidays`);
    if (!row?.departments || !row?.attendance || !row?.holidays) {
      fail('HRM schema is not installed. Run database migration 046.', 503);
    }
    return;
  }

  const pk = serialPkSql(db);
  await ensureSqliteTable(db, `CREATE TABLE IF NOT EXISTS hr_departments (
    ${pk}, name TEXT NOT NULL UNIQUE, code TEXT, description TEXT, manager_id INTEGER,
    is_active INTEGER NOT NULL DEFAULT 1, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)`);
  await ensureSqliteTable(db, `CREATE TABLE IF NOT EXISTS hr_designations (
    ${pk}, department_id INTEGER NOT NULL, name TEXT NOT NULL, code TEXT, description TEXT,
    is_active INTEGER NOT NULL DEFAULT 1, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE(department_id, name))`);
  await ensureColumn(db, 'users', 'department_id', 'INTEGER');
  await ensureColumn(db, 'users', 'designation_id', 'INTEGER');
  // HRM surfaces read the legacy payroll profile fields even when payroll has
  // not been opened yet in a fresh SQLite development database.
  await ensureColumn(db, 'users', 'salary', 'REAL');
  await ensureColumn(db, 'users', 'hire_date', 'TEXT');
  await ensureColumn(db, 'users', 'position', 'TEXT');
  await ensureSqliteTable(db, `CREATE TABLE IF NOT EXISTS hr_attendance (
    ${pk}, employee_id INTEGER NOT NULL, attendance_date TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('present','absent','leave','half_day')),
    check_in TEXT, check_out TEXT, notes TEXT, marked_by INTEGER,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(employee_id, attendance_date))`);
  await ensureSqliteTable(db, `CREATE TABLE IF NOT EXISTS hr_holidays (
    ${pk}, name TEXT NOT NULL, holiday_date TEXT NOT NULL UNIQUE, description TEXT,
    is_recurring INTEGER NOT NULL DEFAULT 0, created_by INTEGER,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)`);
  await db.run(`CREATE INDEX IF NOT EXISTS idx_hr_designations_department ON hr_designations(department_id, is_active)`);
  await db.run(`CREATE INDEX IF NOT EXISTS idx_users_hr_assignment ON users(department_id, designation_id, is_active)`);
  await db.run(`CREATE INDEX IF NOT EXISTS idx_hr_attendance_date ON hr_attendance(attendance_date, employee_id)`);
  await db.run(`CREATE INDEX IF NOT EXISTS idx_hr_holidays_date ON hr_holidays(holiday_date)`);
}

export async function listDepartments(db) {
  return db.all(`SELECT d.*, u.full_name AS manager_name,
    (SELECT COUNT(*) FROM users s WHERE s.department_id=d.id) AS staff_count,
    (SELECT COUNT(*) FROM hr_designations x WHERE x.department_id=d.id) AS designation_count
    FROM hr_departments d LEFT JOIN users u ON u.id=d.manager_id
    ORDER BY d.is_active DESC, d.name`);
}

export async function saveDepartment(db, data) {
  const name = text(data.name, 100);
  if (!name) fail('Enter a department name.');
  const id = nullableId(data.id);
  const duplicate = await db.get(`SELECT id FROM hr_departments WHERE LOWER(name)=LOWER(?) AND id<>?`, [name, id || 0]);
  if (duplicate) fail('A department with this name already exists.', 409);
  const values = [name, text(data.code, 30) || null, text(data.description, 500) || null, nullableId(data.manager_id), data.is_active === false ? 0 : 1];
  if (id) {
    const existing = await db.get(`SELECT id FROM hr_departments WHERE id=?`, [id]);
    if (!existing) fail('Department not found.', 404);
    await db.run(`UPDATE hr_departments SET name=?, code=?, description=?, manager_id=?, is_active=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`, [...values, id]);
  } else {
    await db.run(`INSERT INTO hr_departments (name, code, description, manager_id, is_active) VALUES (?,?,?,?,?)`, values);
  }
  return db.get(`SELECT * FROM hr_departments WHERE id=${id ? '?' : '(SELECT MAX(id) FROM hr_departments)'}`, id ? [id] : []);
}

export async function setDepartmentActive(db, id, active) {
  const result = await db.run(`UPDATE hr_departments SET is_active=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`, [active ? 1 : 0, id]);
  if (!result?.changes) fail('Department not found.', 404);
}

export async function deleteDepartment(db, id) {
  const departmentId = nullableId(id);
  if (!departmentId) fail('Choose a department.');
  const usage = await db.get(`SELECT
    (SELECT COUNT(*) FROM users WHERE department_id=?) AS staff_count,
    (SELECT COUNT(*) FROM hr_designations WHERE department_id=?) AS designation_count`,
  [departmentId, departmentId]);
  if (Number(usage?.staff_count) || Number(usage?.designation_count)) {
    fail('This department is in use. Deactivate it instead.', 409);
  }
  const result = await db.run(`DELETE FROM hr_departments WHERE id=?`, [departmentId]);
  if (!result?.changes) fail('Department not found.', 404);
}

export async function listDesignations(db) {
  return db.all(`SELECT d.*, p.name AS department_name,
    (SELECT COUNT(*) FROM users u WHERE u.designation_id=d.id) AS staff_count
    FROM hr_designations d LEFT JOIN hr_departments p ON p.id=d.department_id
    ORDER BY d.is_active DESC, COALESCE(p.name,''), d.name`);
}

export async function saveDesignation(db, data) {
  const name = text(data.name, 100);
  if (!name) fail('Enter a designation name.');
  const id = nullableId(data.id);
  const departmentId = nullableId(data.department_id);
  if (!departmentId) fail('Choose a department for this designation.');
  const department = await db.get(`SELECT id FROM hr_departments WHERE id=?`, [departmentId]);
  if (!department) fail('Choose a valid department.');
  const duplicate = await db.get(`SELECT id FROM hr_designations WHERE LOWER(name)=LOWER(?) AND COALESCE(department_id,0)=COALESCE(?,0) AND id<>?`, [name, departmentId, id || 0]);
  if (duplicate) fail('This designation already exists in the selected department.', 409);
  const values = [departmentId, name, text(data.code, 30) || null, text(data.description, 500) || null, data.is_active === false ? 0 : 1];
  if (id) {
    const existing = await db.get(`SELECT id FROM hr_designations WHERE id=?`, [id]);
    if (!existing) fail('Designation not found.', 404);
    await db.run(`UPDATE hr_designations SET department_id=?, name=?, code=?, description=?, is_active=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`, [...values, id]);
  } else {
    await db.run(`INSERT INTO hr_designations (department_id, name, code, description, is_active) VALUES (?,?,?,?,?)`, values);
  }
  return db.get(`SELECT * FROM hr_designations WHERE id=${id ? '?' : '(SELECT MAX(id) FROM hr_designations)'}`, id ? [id] : []);
}

export async function setDesignationActive(db, id, active) {
  const result = await db.run(`UPDATE hr_designations SET is_active=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`, [active ? 1 : 0, id]);
  if (!result?.changes) fail('Designation not found.', 404);
}

export async function deleteDesignation(db, id) {
  const designationId = nullableId(id);
  if (!designationId) fail('Choose a designation.');
  const usage = await db.get(`SELECT COUNT(*) AS staff_count FROM users WHERE designation_id=?`, [designationId]);
  if (Number(usage?.staff_count)) fail('This designation is in use. Deactivate it instead.', 409);
  const result = await db.run(`DELETE FROM hr_designations WHERE id=?`, [designationId]);
  if (!result?.changes) fail('Designation not found.', 404);
}

export async function hrmOptions(db) {
  const [departments, designations] = await Promise.all([listDepartments(db), listDesignations(db)]);
  return { departments, designations };
}

export async function validateStaffAssignment(db, departmentValue, designationValue, current = {}) {
  let departmentId = nullableId(departmentValue);
  const designationId = nullableId(designationValue);
  if (designationId) {
    const designation = await db.get(`SELECT id, department_id, is_active FROM hr_designations WHERE id=?`, [designationId]);
    const keepingInactive = designationId === nullableId(current.designationId);
    if (!designation || (Number(designation.is_active) !== 1 && !keepingInactive)) fail('Choose a valid active designation.');
    if (!designation.department_id) fail('The selected designation must belong to a department.');
    if (departmentId && Number(designation.department_id) !== departmentId) {
      fail('The designation does not belong to the selected department.');
    }
    if (!departmentId) departmentId = Number(designation.department_id);
  }
  if (departmentId) {
    const department = await db.get(`SELECT id, is_active FROM hr_departments WHERE id=?`, [departmentId]);
    const keepingInactive = departmentId === nullableId(current.departmentId);
    if (!department || (Number(department.is_active) !== 1 && !keepingInactive)) fail('Choose a valid active department.');
  }
  return { departmentId, designationId };
}

function cleanDate(value) {
  const date = text(value, 10) || nepalDateString();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail('Use a valid attendance date.');
  return date;
}

const cleanTime = (value) => {
  const valueText = text(value, 5);
  if (!valueText) return null;
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(valueText)) fail('Use 24-hour time such as 09:30.');
  return valueText;
};

export async function attendanceForDate(db, value) {
  const date = cleanDate(value);
  const rows = await db.all(`SELECT u.id AS employee_id, u.full_name, u.username, u.role, u.position,
    u.department_id, u.designation_id, d.name AS department_name, g.name AS designation_name,
    a.id, a.status, a.check_in, a.check_out, a.notes, a.updated_at
    FROM users u
    LEFT JOIN hr_departments d ON d.id=u.department_id
    LEFT JOIN hr_designations g ON g.id=u.designation_id
    LEFT JOIN hr_attendance a ON a.employee_id=u.id AND a.attendance_date=?
    WHERE COALESCE(u.is_active,1)=1
    ORDER BY COALESCE(d.name,''), u.full_name, u.username`, [date]);
  const summary = { total: rows.length, unmarked: 0, present: 0, absent: 0, leave: 0, half_day: 0 };
  for (const row of rows) {
    if (ATTENDANCE_STATUSES.has(row.status)) summary[row.status] += 1;
    else summary.unmarked += 1;
  }
  return { date, rows, summary };
}

export async function saveAttendance(db, records, markedBy) {
  const list = Array.isArray(records) ? records : [records];
  if (!list.length) fail('No attendance records supplied.');
  await db.transaction(async (tx) => {
    for (const row of list) {
      const employeeId = nullableId(row.employee_id);
      const date = cleanDate(row.attendance_date);
      const status = text(row.status, 20);
      if (!employeeId) fail('Choose a staff member.');
      const employee = await tx.get(`SELECT id FROM users WHERE id=?`, [employeeId]);
      if (!employee) fail('Staff member not found.', 404);
      if (!status) {
        await tx.run(`DELETE FROM hr_attendance WHERE employee_id=? AND attendance_date=?`, [employeeId, date]);
        continue;
      }
      if (!ATTENDANCE_STATUSES.has(status)) fail('Choose Present, Absent, Leave, or Half-day.');
      await tx.run(`INSERT INTO hr_attendance
        (employee_id, attendance_date, status, check_in, check_out, notes, marked_by, updated_at)
        VALUES (?,?,?,?,?,?,?,CURRENT_TIMESTAMP)
        ON CONFLICT(employee_id, attendance_date) DO UPDATE SET
          status=excluded.status, check_in=excluded.check_in, check_out=excluded.check_out,
          notes=excluded.notes, marked_by=excluded.marked_by, updated_at=CURRENT_TIMESTAMP`,
      [employeeId, date, status, cleanTime(row.check_in), cleanTime(row.check_out), text(row.notes, 500) || null, markedBy || null]);
    }
  });
}

export async function listHolidays(db) {
  return db.all(`SELECT h.*, u.full_name AS created_by_name
    FROM hr_holidays h LEFT JOIN users u ON u.id=h.created_by
    ORDER BY h.holiday_date DESC, h.name`);
}

export async function saveHoliday(db, data, actorId) {
  const id = nullableId(data.id);
  const name = text(data.name, 120);
  const date = cleanDate(data.holiday_date);
  if (!name) fail('Enter a holiday name.');
  const duplicate = await db.get(`SELECT id FROM hr_holidays WHERE holiday_date=? AND id<>?`, [date, id || 0]);
  if (duplicate) fail('A holiday already exists on this date.', 409);
  const values = [name, date, text(data.description, 500) || null, data.is_recurring ? 1 : 0];
  if (id) {
    const result = await db.run(`UPDATE hr_holidays SET name=?, holiday_date=?, description=?, is_recurring=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`, [...values, id]);
    if (!result?.changes) fail('Holiday not found.', 404);
  } else {
    await db.run(`INSERT INTO hr_holidays (name, holiday_date, description, is_recurring, created_by) VALUES (?,?,?,?,?)`, [...values, actorId || null]);
  }
  return db.get(`SELECT * FROM hr_holidays WHERE id=${id ? '?' : '(SELECT MAX(id) FROM hr_holidays)'}`, id ? [id] : []);
}

export async function deleteHoliday(db, id) {
  const result = await db.run(`DELETE FROM hr_holidays WHERE id=?`, [id]);
  if (!result?.changes) fail('Holiday not found.', 404);
}
