'use client';

import { useEffect, useMemo, useState } from 'react';
import AdminLayout from '@/components/admin/admin-layout';
import DateInput from '@/components/ui/date-input';
import { apiJson } from '@/lib/authed-fetch';
import { friendlyFromError, friendlyMessage } from '@/lib/friendly-message';
import { useToast } from '@/components/ui/toast';
import { useConfirm } from '@/components/ui/confirm';
import { CalendarCheck, CheckCheck, Save } from 'lucide-react';

const STATUSES = [
  ['present', 'Present'], ['absent', 'Absent'], ['leave', 'Leave'], ['half_day', 'Half-day'],
];
const STATUS_TONE = {
  present: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  absent: 'border-red-200 bg-red-50 text-red-800',
  leave: 'border-violet-200 bg-violet-50 text-violet-800',
  half_day: 'border-amber-200 bg-amber-50 text-amber-800',
};
const todayNepal = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kathmandu', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

export default function AttendancePage() {
  const { addToast } = useToast();
  const { confirm } = useConfirm();
  const [date, setDate] = useState(todayNepal);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const load = async (selectedDate = date) => {
    setLoading(true);
    try {
      const data = await apiJson(`/api/admin/hrm/attendance?date=${selectedDate}`);
      setRows((data.rows || []).map((row) => ({ ...row, status: row.status || '' })));
      setDirty(false);
    } catch (error) {
      addToast(friendlyFromError(error, 'load_failed'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(date); }, [date]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentSummary = useMemo(() => {
    const next = { total: rows.length, unmarked: 0, present: 0, absent: 0, leave: 0, half_day: 0 };
    rows.forEach((row) => { if (next[row.status] !== undefined) next[row.status] += 1; else next.unmarked += 1; });
    return next;
  }, [rows]);

  const updateRow = (employeeId, patch) => {
    setRows((current) => current.map((row) => Number(row.employee_id) === Number(employeeId) ? { ...row, ...patch } : row));
    setDirty(true);
  };

  const markAllPresent = () => {
    setRows((current) => current.map((row) => row.status ? row : { ...row, status: 'present' }));
    setDirty(true);
  };

  const changeDate = async (nextDate) => {
    if (dirty) {
      const discard = await confirm({
        title: 'Discard unsaved attendance?',
        message: 'Changing the date will discard edits that have not been saved.',
        tone: 'warning',
        confirmLabel: 'Discard and change date',
      });
      if (!discard) return;
    }
    setDate(nextDate);
  };

  const save = async () => {
    setSaving(true);
    try {
      await apiJson('/api/admin/hrm/attendance', {
        method: 'POST',
        body: JSON.stringify({ records: rows.map((row) => ({ employee_id: row.employee_id, attendance_date: date, status: row.status, check_in: row.check_in || null, check_out: row.check_out || null, notes: row.notes || null })) }),
      });
      addToast(friendlyMessage('save_success', { description: `Attendance saved for ${date}.` }));
      await load(date);
    } catch (error) {
      addToast(friendlyFromError(error, 'save_failed'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <main className="min-h-full bg-gray-50 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl space-y-5">
          <header className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div><h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Attendance</h1><p className="mt-1 text-sm text-gray-600">Record each staff member’s daily attendance, working times, and notes.</p></div>
            <div className="flex flex-wrap items-end gap-2">
              <label className="block"><span className="mb-1 block text-xs font-semibold text-gray-600">Attendance date</span><DateInput value={date} onChange={changeDate} max={todayNepal()} className="h-11 w-40 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900" /></label>
              <button type="button" onClick={markAllPresent} disabled={loading || rows.length === 0} className="inline-flex h-11 items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"><CheckCheck className="h-4 w-4" /> Mark unmarked present</button>
              <button type="button" onClick={save} disabled={saving || !dirty} className="inline-flex h-11 items-center gap-2 rounded-lg bg-gray-950 px-4 text-sm font-semibold text-white hover:bg-black disabled:opacity-50"><Save className="h-4 w-4" /> {saving ? 'Saving…' : 'Save Attendance'}</button>
            </div>
          </header>

          <section className="grid grid-cols-2 overflow-hidden rounded-2xl border border-gray-200 bg-white sm:grid-cols-5" aria-label="Attendance summary">
            {[
              ['Staff', currentSummary.total, 'text-gray-900'], ['Present', currentSummary.present, 'text-emerald-700'], ['Absent', currentSummary.absent, 'text-red-700'], ['Leave', currentSummary.leave, 'text-violet-700'], ['Half-day', currentSummary.half_day, 'text-amber-700'],
            ].map(([label, value, tone]) => <div key={label} className="border-b border-r border-gray-100 px-4 py-3 last:border-r-0 sm:border-b-0"><p className={`text-xl font-bold tabular-nums ${tone}`}>{value}</p><p className="mt-0.5 text-xs font-medium text-gray-500">{label}</p></div>)}
          </section>

          <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-5 py-3 font-semibold">Staff member</th><th className="px-5 py-3 font-semibold">Department</th><th className="px-5 py-3 font-semibold">Attendance</th><th className="px-5 py-3 font-semibold">Check in</th><th className="px-5 py-3 font-semibold">Check out</th><th className="px-5 py-3 font-semibold">Notes</th></tr></thead>
                <tbody className="divide-y divide-gray-100">
                  {rows.map((row) => <tr key={row.employee_id} className="align-top hover:bg-gray-50"><td className="px-5 py-4"><p className="font-semibold text-gray-900">{row.full_name || row.username}</p><p className="mt-0.5 text-xs text-gray-500">{row.designation_name || row.position || row.role}</p></td><td className="px-5 py-4 text-gray-700">{row.department_name || 'Unassigned'}</td><td className="px-5 py-4"><select value={row.status} onChange={(e) => updateRow(row.employee_id, { status: e.target.value })} className={`h-10 w-32 rounded-lg border px-2 text-sm font-medium ${STATUS_TONE[row.status] || 'border-gray-300 bg-white text-gray-600'}`}><option value="">Unmarked</option>{STATUSES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></td><td className="px-5 py-4"><input type="time" value={row.check_in || ''} onChange={(e) => updateRow(row.employee_id, { check_in: e.target.value })} disabled={!['present','half_day'].includes(row.status)} className="h-10 rounded-lg border border-gray-300 px-2 text-gray-900 disabled:bg-gray-100 disabled:text-gray-400" /></td><td className="px-5 py-4"><input type="time" value={row.check_out || ''} onChange={(e) => updateRow(row.employee_id, { check_out: e.target.value })} disabled={!['present','half_day'].includes(row.status)} className="h-10 rounded-lg border border-gray-300 px-2 text-gray-900 disabled:bg-gray-100 disabled:text-gray-400" /></td><td className="px-5 py-4"><input value={row.notes || ''} onChange={(e) => updateRow(row.employee_id, { notes: e.target.value })} placeholder="Optional note" className="h-10 w-full min-w-48 rounded-lg border border-gray-300 px-3 text-gray-900" /></td></tr>)}
                </tbody>
              </table>
            </div>
            {loading && <div className="px-6 py-14 text-center text-sm text-gray-500">Loading attendance…</div>}
            {!loading && rows.length === 0 && <div className="px-6 py-14 text-center"><CalendarCheck className="mx-auto h-10 w-10 text-gray-300" /><p className="mt-3 font-medium text-gray-700">No active staff members.</p><p className="mt-1 text-sm text-gray-500">Add or activate staff before recording attendance.</p></div>}
          </section>
          {dirty && <p className="text-xs font-medium text-amber-700">You have unsaved attendance changes.</p>}
        </div>
      </main>
    </AdminLayout>
  );
}
