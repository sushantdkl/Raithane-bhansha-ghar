import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { ensurePayrollSchema, getPerformance } from '@/lib/payroll.js';
import { ensureHrmSchema } from '@/lib/hrm.js';

export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await Promise.all([ensurePayrollSchema(db), ensureHrmSchema(db)]);
    return NextResponse.json({ performance: await getPerformance(db) });
  } catch (error) {
    return handleRouteError(error, 'Failed to load employee performance');
  }
}
