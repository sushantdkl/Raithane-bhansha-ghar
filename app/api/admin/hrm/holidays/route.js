import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { ensureHrmSchema, listHolidays, saveHoliday, deleteHoliday } from '@/lib/hrm.js';

export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensureHrmSchema(db);
    return NextResponse.json({ holidays: await listHolidays(db) });
  } catch (error) {
    return handleRouteError(error, 'Failed to load holidays');
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensureHrmSchema(db);
    const holiday = await saveHoliday(db, await request.json(), auth.user?.id || null);
    return NextResponse.json({ message: 'Holiday added.', holiday }, { status: 201 });
  } catch (error) {
    return handleRouteError(error, 'Failed to add holiday');
  }
}

export async function PUT(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensureHrmSchema(db);
    const holiday = await saveHoliday(db, await request.json(), auth.user?.id || null);
    return NextResponse.json({ message: 'Holiday updated.', holiday });
  } catch (error) {
    return handleRouteError(error, 'Failed to update holiday');
  }
}

export async function DELETE(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const id = new URL(request.url).searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Which holiday?' }, { status: 400 });
    const db = Database.getInstance();
    await ensureHrmSchema(db);
    await deleteHoliday(db, id);
    return NextResponse.json({ message: 'Holiday deleted.' });
  } catch (error) {
    return handleRouteError(error, 'Failed to delete holiday');
  }
}

