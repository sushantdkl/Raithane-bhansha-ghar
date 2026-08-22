'use client';

/**
 * Cashier sales reports.
 *
 * Reads the same server-side engine the admin Reports centre uses, so a
 * cashier and the owner never see two different numbers for the same shift.
 *
 * It used to derive everything in the browser from two unrelated endpoints,
 * and got several things wrong doing it: tax and service charge summed fields
 * the payments API does not return (so both tiles were permanently zero), a
 * bill's discount was counted once per payment row (so splitting a bill
 * multiplied its discount), sales came from payments while the order count
 * came from a separate unfiltered list (so the average was a ratio of two
 * different populations), and peak hours were bucketed with
 * `new Date(...).getHours()` — the browser's clock, on a UTC timestamp, which
 * put a 7 PM dinner service in the early afternoon.
 *
 * The server answers all of that correctly and in Nepal time, so this page
 * only presents it.
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, TrendingUp, Download, RefreshCw, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import {
  QuickChips, KpiCards, ChartCard, ChartGrid, BarChart, TrendChart, RankBars,
  BusinessInsights, DataTable, DataNotes,
} from '@/components/admin/report-kit';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'sales', label: 'Sales' },
  { id: 'orders', label: 'Orders' },
  { id: 'menu', label: 'Menu' },
  { id: 'tables', label: 'Tables' },
];

const PERIODS = [
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: 'week', label: 'Last 7 days' },
  { id: 'month', label: 'This month' },
];

const TAB_GUIDE = {
  overview: 'How the shift traded overall.',
  sales: 'What sold, and how the money came in.',
  orders: 'How orders moved through the kitchen.',
  menu: 'Which dishes are carrying the day.',
  tables: 'How hard each table is working.',
};

const allZero = (series) => !series?.length || series.every((d) => !d.value);

export default function CashierReportsPage() {
  const router = useRouter();
  const { apiCall } = useAuth();

  const [tab, setTab] = useState('overview');
  const [period, setPeriod] = useState('today');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const query = useMemo(() => new URLSearchParams({ tab, period }).toString(), [tab, period]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiCall(`/api/admin/reports?${query}`);
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'The report could not be built.');
      setData(body);
    } catch (err) {
      setError(err.message);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [apiCall, query]);

  useEffect(() => { load(); }, [load]);

  /** Re-fetch with the row caps lifted so a download is never the truncated view. */
  const fetchFullTable = useCallback(
    async (tableId) => {
      const res = await apiCall(`/api/admin/reports?${query}&export=1`);
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'The export could not be built.');
      const all = body.tables || [];
      return (all.find((t) => t.id === tableId) || all[0])?.rows || [];
    },
    [apiCall, query]
  );

  const tables = data?.tables || [];
  const capped = tables.filter((t) => t.truncated);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => router.push('/cashier')}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700"
            aria-label="Back to dashboard"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <TrendingUp className="h-5 w-5 text-slate-500" />
            Reports
          </h1>
          <span className="ml-auto text-xs text-slate-500">{data?.range?.label || ''}</span>
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-2">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriod(p.id)}
              className={`h-9 shrink-0 rounded-xl px-3 text-sm font-semibold ${
                period === p.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`h-8 shrink-0 rounded-full border px-3 text-xs font-semibold ${
                tab === t.id ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-5">
        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
            <button type="button" onClick={load} className="ml-2 font-semibold underline">Try again</button>
          </div>
        )}

        {loading && !data && <p className="py-24 text-center text-sm text-slate-500">Building your report…</p>}

        {data && (
          <div className={`space-y-5 ${loading ? 'opacity-60' : ''}`}>
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm">
              <p className="text-sm text-slate-700">
                <span className="font-semibold text-slate-900">{TAB_GUIDE[tab]}</span>{' '}
                Counting <b className="font-semibold text-slate-900">{data.range?.label || 'the selected dates'}</b>.
              </p>
              {capped.length > 0 && (
                <p className="mt-2 flex items-start gap-1.5 text-xs text-amber-700">
                  <AlertTriangle className="mt-px h-3.5 w-3.5 shrink-0" />
                  <span>
                    {capped.map((t) => t.title || t.id).join(' and ')} {capped.length === 1 ? 'is' : 'are'} showing the
                    first {capped[0].limit} row(s) only. Use the table’s own download for the complete list.
                  </span>
                </p>
              )}
            </div>

            <QuickChips chips={data.chips} />
            <KpiCards kpis={data.kpis} />
            <CashierCharts tab={tab} data={data} />
            <BusinessInsights insights={data.insights} />

            {tables.map((t) => (
              <DataTable
                key={t.id}
                title={t.title || 'Details'}
                columns={t.columns}
                rows={t.rows}
                empty={t.empty}
                accent={t.accent}
                truncated={t.truncated}
                limit={t.limit}
                onExportAll={() => fetchFullTable(t.id)}
                csvName={`cashier-${tab}-${t.id}`}
              />
            ))}

            <DataNotes notes={data.notes} />

            <p className="flex items-center justify-center gap-1.5 pb-4 text-xs text-slate-400">
              <Download className="h-3.5 w-3.5" />
              Every table above downloads as CSV from its own header.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

/** The charts each tab carries, mirroring the admin layouts for the same tabs. */
function CashierCharts({ tab, data }) {
  const c = data.charts || {};

  if (tab === 'overview') {
    return (
      <ChartGrid>
        <ChartCard title="Revenue Trend" hint="Settled bills per day" isEmpty={allZero(c.revenueTrend)} empty="No revenue was taken during the selected period.">
          <TrendChart data={c.revenueTrend} color="blue" />
        </ChartCard>
        <ChartCard title="Top Selling Items" isEmpty={!c.topItems?.length} empty="No menu items were sold during the selected period.">
          <RankBars data={c.topItems} color="slate" />
        </ChartCard>
      </ChartGrid>
    );
  }

  if (tab === 'sales') {
    return (
      <>
        <ChartCard title="Revenue Trend" hint="Settled bills per day" isEmpty={allZero(c.revenueTrend)} empty="No revenue was taken during the selected period.">
          <TrendChart data={c.revenueTrend} color="blue" />
        </ChartCard>
        <ChartGrid>
          <ChartCard title="Sales by Hour" hint="Nepal time" isEmpty={allZero(c.byHour)} empty="No bills were settled at any hour in this range.">
            <BarChart data={c.byHour} color="violet" />
          </ChartCard>
          <ChartCard title="Sales by Payment Method" isEmpty={!c.byPayment?.length} empty="No payments were recorded against bills in this period.">
            <RankBars data={c.byPayment} color="emerald" />
          </ChartCard>
        </ChartGrid>
        <ChartGrid>
          <ChartCard title="Sales by Category" isEmpty={!c.byCategory?.length} empty="No categorised items were sold in this period.">
            <RankBars data={c.byCategory} color="blue" />
          </ChartCard>
          <ChartCard title="Sales by Waiter" isEmpty={!c.byWaiter?.length} empty="No orders in this period were assigned to a waiter.">
            <RankBars data={c.byWaiter} color="slate" />
          </ChartCard>
        </ChartGrid>
      </>
    );
  }

  if (tab === 'orders') {
    return (
      <ChartGrid>
        <ChartCard title="Orders per Hour" hint="Nepal time" isEmpty={allZero(c.perHour)} empty="No orders were placed in the selected period.">
          <BarChart data={c.perHour} color="violet" format="number" />
        </ChartCard>
        <ChartCard title="Order Types" isEmpty={!c.orderTypes?.length} empty="No orders were placed in the selected period.">
          <RankBars data={c.orderTypes} color="amber" format="number" />
        </ChartCard>
      </ChartGrid>
    );
  }

  if (tab === 'menu') {
    return (
      <>
        <ChartCard title="Top Selling Items" hint="By revenue" isEmpty={!c.topItems?.length} empty="No menu items were sold during the selected period.">
          <RankBars data={c.topItems} color="slate" />
        </ChartCard>
        <ChartCard title="Menu Category Performance" isEmpty={!c.categoryPerformance?.length} empty="No categorised items were sold in this period.">
          <RankBars data={c.categoryPerformance} color="blue" />
        </ChartCard>
      </>
    );
  }

  if (tab === 'tables') {
    return (
      <ChartGrid>
        <ChartCard title="Table Usage" hint="Settled orders per table" isEmpty={allZero(c.usage)} empty="No table took a settled order in this period.">
          <BarChart data={c.usage} color="blue" format="number" />
        </ChartCard>
        <ChartCard title="Peak Occupancy" hint="Orders opened per hour, Nepal time" isEmpty={allZero(c.peakOccupancy)} empty="No orders were opened in this period.">
          <BarChart data={c.peakOccupancy} color="violet" format="number" />
        </ChartCard>
      </ChartGrid>
    );
  }

  return null;
}
