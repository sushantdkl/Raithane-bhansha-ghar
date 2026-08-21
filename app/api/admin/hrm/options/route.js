import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { ensureHrmSchema, hrmOptions } from '@/lib/hrm.js';

export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensureHrmSchema(db);
    return NextResponse.json(await hrmOptions(db));
  } catch (error) {
    return handleRouteError(error, 'Failed to load HRM options');
  }
}

