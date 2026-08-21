-- 046: Human resource management around the existing users/payroll model.
-- Existing user ids remain the staff identity used by authentication, POS and payroll.

CREATE TABLE IF NOT EXISTS hr_departments (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  code TEXT,
  description TEXT,
  manager_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  is_active SMALLINT NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS hr_designations (
  id SERIAL PRIMARY KEY,
  department_id INTEGER NOT NULL REFERENCES hr_departments(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  code TEXT,
  description TEXT,
  is_active SMALLINT NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (department_id, name)
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS department_id INTEGER REFERENCES hr_departments(id) ON DELETE SET NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS designation_id INTEGER REFERENCES hr_designations(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS hr_attendance (
  id SERIAL PRIMARY KEY,
  employee_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  attendance_date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('present','absent','leave','half_day')),
  check_in TEXT,
  check_out TEXT,
  notes TEXT,
  marked_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (employee_id, attendance_date)
);

CREATE TABLE IF NOT EXISTS hr_holidays (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  holiday_date DATE NOT NULL UNIQUE,
  description TEXT,
  is_recurring SMALLINT NOT NULL DEFAULT 0,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_hr_designations_department ON hr_designations(department_id, is_active);
CREATE INDEX IF NOT EXISTS idx_users_hr_assignment ON users(department_id, designation_id, is_active);
CREATE INDEX IF NOT EXISTS idx_hr_attendance_date ON hr_attendance(attendance_date DESC, employee_id);
CREATE INDEX IF NOT EXISTS idx_hr_holidays_date ON hr_holidays(holiday_date DESC);
