import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { deleteDesignation, ensureHrmSchema, listDesignations, saveDesignation, setDesignationActive } from '@/lib/hrm.js';

export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensureHrmSchema(db);
    return NextResponse.json({ designations: await listDesignations(db) });
  } catch (error) {
    return handleRouteError(error, 'Failed to load designations');
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensureHrmSchema(db);
    const designation = await saveDesignation(db, await request.json());
    return NextResponse.json({ message: 'Designation added.', designation }, { status: 201 });
  } catch (error) {
    return handleRouteError(error, 'Failed to add designation');
  }
}

export async function PUT(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensureHrmSchema(db);
    const designation = await saveDesignation(db, await request.json());
    return NextResponse.json({ message: 'Designation updated.', designation });
  } catch (error) {
    return handleRouteError(error, 'Failed to update designation');
  }
}

export async function PATCH(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const data = await request.json();
    if (!data.id) return NextResponse.json({ error: 'Which designation?' }, { status: 400 });
    const db = Database.getInstance();
    await ensureHrmSchema(db);
    await setDesignationActive(db, data.id, !!data.is_active);
    return NextResponse.json({ message: data.is_active ? 'Designation activated.' : 'Designation deactivated.' });
  } catch (error) {
    return handleRouteError(error, 'Failed to update designation status');
  }
}

export async function DELETE(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const id = new URL(request.url).searchParams.get('id');
    const db = Database.getInstance();
    await ensureHrmSchema(db);
    await deleteDesignation(db, id);
    return NextResponse.json({ message: 'Designation deleted.' });
  } catch (error) {
    return handleRouteError(error, 'Failed to delete designation');
  }
}
