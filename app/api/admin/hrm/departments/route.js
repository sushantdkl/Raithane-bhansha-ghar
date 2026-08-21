import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { deleteDepartment, ensureHrmSchema, listDepartments, saveDepartment, setDepartmentActive } from '@/lib/hrm.js';

export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensureHrmSchema(db);
    return NextResponse.json({ departments: await listDepartments(db) });
  } catch (error) {
    return handleRouteError(error, 'Failed to load departments');
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensureHrmSchema(db);
    const department = await saveDepartment(db, await request.json());
    return NextResponse.json({ message: 'Department added.', department }, { status: 201 });
  } catch (error) {
    return handleRouteError(error, 'Failed to add department');
  }
}

export async function PUT(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensureHrmSchema(db);
    const department = await saveDepartment(db, await request.json());
    return NextResponse.json({ message: 'Department updated.', department });
  } catch (error) {
    return handleRouteError(error, 'Failed to update department');
  }
}

export async function PATCH(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const data = await request.json();
    if (!data.id) return NextResponse.json({ error: 'Which department?' }, { status: 400 });
    const db = Database.getInstance();
    await ensureHrmSchema(db);
    await setDepartmentActive(db, data.id, !!data.is_active);
    return NextResponse.json({ message: data.is_active ? 'Department activated.' : 'Department deactivated.' });
  } catch (error) {
    return handleRouteError(error, 'Failed to update department status');
  }
}

export async function DELETE(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const id = new URL(request.url).searchParams.get('id');
    const db = Database.getInstance();
    await ensureHrmSchema(db);
    await deleteDepartment(db, id);
    return NextResponse.json({ message: 'Department deleted.' });
  } catch (error) {
    return handleRouteError(error, 'Failed to delete department');
  }
}
