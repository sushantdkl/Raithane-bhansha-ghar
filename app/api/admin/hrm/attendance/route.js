import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { ensureHrmSchema, attendanceForDate, saveAttendance } from '@/lib/hrm.js';

export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensureHrmSchema(db);
    const date = new URL(request.url).searchParams.get('date');
    return NextResponse.json(await attendanceForDate(db, date));
  } catch (error) {
    return handleRouteError(error, 'Failed to load attendance');
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const data = await request.json();
    const db = Database.getInstance();
    await ensureHrmSchema(db);
    await saveAttendance(db, data.records || data, auth.user?.id || null);
    return NextResponse.json({ message: 'Attendance saved.' });
  } catch (error) {
    return handleRouteError(error, 'Failed to save attendance');
  }
}

