import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { resolvePeriodRange } from '@/lib/report-dates.js';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { buildReport, CASHIER_REPORT_TABS, ensureReportSchema, getFilterOptions, REPORT_TABS } from '@/lib/reports.js';

export async function GET(request) {
  try {
    const auth = await requireAuth(request, {
      rolesOrPermissions: { roles: ['admin'], permissions: ['cashier.reports'] },
    });
    if (auth.error) return auth.error;

    const isAdmin = auth.user?.role === 'admin';
    const allowedTabs = isAdmin ? REPORT_TABS : CASHIER_REPORT_TABS;

    const { searchParams } = new URL(request.url);
    const requested = (searchParams.get('tab') || 'overview').toLowerCase();
    const tab = allowedTabs.includes(requested) ? requested : allowedTabs[0];

    const range = resolvePeriodRange(
      searchParams.get('period') || 'week',
      searchParams.get('startDate'),
      searchParams.get('endDate')
    );

    const filters = {
      businessDayId: Number(searchParams.get('businessDayId')) || null,
      employeeId: Number(searchParams.get('employeeId')) || null,
      categoryId: Number(searchParams.get('categoryId')) || null,
      foodGroup: searchParams.get('foodGroup') || null,
      paymentMethod: searchParams.get('paymentMethod') || null,
      orderType: searchParams.get('orderType') || null,
      search: (searchParams.get('search') || '').trim() || null,
      // export=1 lifts the detail-table cap so a download is the complete set,
      // not the first 500 rows the screen happened to show.
      exportAll: searchParams.get('export') === '1',
      detailLimit: Number(searchParams.get('detail_limit')) || null,
    };

    const db = Database.getInstance();
    // Tables and columns the report queries expect but older databases may not
    // have. Kept in lib/reports.js beside the queries themselves.
    await ensureReportSchema(db);
    if (filters.businessDayId) {
      const day = await db.get('SELECT id,business_date,status,opened_at,closed_at FROM business_days WHERE id=?', [filters.businessDayId]);
      if (!day) return NextResponse.json({ error: 'Business day not found.' }, { status: 404 });
      range.start = String(day.business_date).slice(0, 10);
      range.end = range.start;
      range.period = 'business_day';
      range.label = `Business Day · ${range.start}${day.status === 'open' ? ' · Open' : ''}`;
      range.businessDayId = day.id;
    }
    const [data, options] = await Promise.all([
      buildReport(db, tab, range, filters),
      searchParams.get('withOptions') === '1' ? getFilterOptions(db) : Promise.resolve(null),
    ]);

    return NextResponse.json({ tab, range, filters, allowedTabs, ...data, ...(options ? { options } : {}) });
  } catch (error) {
    return handleRouteError(error, 'Failed to build the report.');
  }
}
