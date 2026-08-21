"use client";

import { useEffect, useMemo, useState } from "react";
import AdminLayout from "@/components/admin/admin-layout";
import DateInput from "@/components/ui/date-input";
import { apiJson } from "@/lib/authed-fetch";
import { friendlyFromError, friendlyMessage } from "@/lib/friendly-message";
import { useToast } from "@/components/ui/toast";
import { useConfirm } from "@/components/ui/confirm";
import { CalendarDays, Pencil, Plus, Trash2, X } from "lucide-react";
import { formatNepalDate } from "@/lib/time-utils";

const EMPTY = {
  name: "",
  holiday_date: "",
  description: "",
  is_recurring: false,
};
const todayNepal = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
const effectiveDate = (row, today) => {
  const original = String(row.holiday_date).slice(0, 10);
  if (Number(row.is_recurring) !== 1) return original;
  const monthDay = original.slice(4);
  const thisYear = `${today.slice(0, 4)}${monthDay}`;
  return thisYear >= today
    ? thisYear
    : `${Number(today.slice(0, 4)) + 1}${monthDay}`;
};

export default function HolidaysPage() {
  const { addToast } = useToast();
  const { confirm } = useConfirm();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const load = async () => {
    try {
      const data = await apiJson("/api/admin/hrm/holidays");
      setRows(data.holidays || []);
    } catch (error) {
      addToast(friendlyFromError(error, "load_failed"));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const upcoming = useMemo(() => {
    const today = todayNepal();
    return rows
      .map((row) => ({ ...row, effective_date: effectiveDate(row, today) }))
      .filter((row) => row.effective_date >= today)
      .sort((a, b) => a.effective_date.localeCompare(b.effective_date));
  }, [rows]);
  const past = useMemo(() => {
    const today = todayNepal();
    return rows.filter(
      (row) =>
        Number(row.is_recurring) !== 1 &&
        String(row.holiday_date).slice(0, 10) < today,
    );
  }, [rows]);
  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setFormOpen(true);
  };
  const openEdit = (row) => {
    setEditing(row);
    setForm({
      name: row.name,
      holiday_date: String(row.holiday_date).slice(0, 10),
      description: row.description || "",
      is_recurring: Number(row.is_recurring) === 1,
    });
    setFormOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.holiday_date) {
      addToast(
        friendlyMessage("validation", {
          description: "Enter the holiday name and date.",
        }),
      );
      return;
    }
    setSaving(true);
    try {
      await apiJson("/api/admin/hrm/holidays", {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify({ ...form, id: editing?.id }),
      });
      addToast(
        friendlyMessage("save_success", {
          description: `Holiday ${editing ? "updated" : "added"}.`,
        }),
      );
      setFormOpen(false);
      setEditing(null);
      setForm(EMPTY);
      await load();
    } catch (error) {
      addToast(friendlyFromError(error, "save_failed"));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row) => {
    const ok = await confirm({
      title: `Delete ${row.name}?`,
      message:
        "This removes the holiday from the HRM calendar. Existing attendance records are unchanged.",
      tone: "delete",
      confirmLabel: "Delete holiday",
    });
    if (!ok) return;
    try {
      await apiJson(`/api/admin/hrm/holidays?id=${row.id}`, {
        method: "DELETE",
      });
      await load();
    } catch (error) {
      addToast(friendlyFromError(error, "delete_failed"));
    }
  };

  const HolidayTable = ({ title, data, quiet = false }) => (
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="border-b border-gray-200 px-5 py-4">
        <h2 className="font-semibold text-gray-900">{title}</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-5 py-3 font-semibold">Holiday</th>
              <th className="px-5 py-3 font-semibold">Date</th>
              <th className="px-5 py-3 font-semibold">Details</th>
              <th className="px-5 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.map((row) => (
              <tr
                key={row.id}
                className={quiet ? "text-gray-500" : "hover:bg-gray-50"}
              >
                <td className="px-5 py-4">
                  <span className="font-semibold text-gray-900">
                    {row.name}
                  </span>
                  {Number(row.is_recurring) === 1 && (
                    <span className="ml-2 rounded-full border border-violet-200 px-2 py-0.5 text-[11px] font-semibold text-violet-800">
                      Annual
                    </span>
                  )}
                </td>
                <td className="px-5 py-4 tabular-nums">
                  {formatNepalDate(row.effective_date || row.holiday_date)}
                </td>
                <td className="px-5 py-4">{row.description || "—"}</td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(row)}
                      className="rounded-lg p-2 text-blue-700 hover:bg-blue-50"
                      aria-label={`Edit ${row.name}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(row)}
                      className="rounded-lg p-2 text-red-700 hover:bg-red-50"
                      aria-label={`Delete ${row.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!loading && data.length === 0 && (
        <div className="px-6 py-10 text-center text-sm text-gray-500">
          No {title.toLowerCase()}.
        </div>
      )}
    </section>
  );

  return (
    <AdminLayout>
      <main className="min-h-full bg-gray-50 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl space-y-5">
          <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                Holidays
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Maintain the restaurant-wide holiday calendar used by HRM.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-gray-950 px-4 text-sm font-semibold text-white hover:bg-black"
            >
              <Plus className="h-4 w-4" /> Add Holiday
            </button>
          </header>
          {formOpen && (
            <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                  {editing ? "Edit Holiday" : "New Holiday"}
                </h2>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                  aria-label="Close form"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className="mb-1.5 block text-sm font-medium text-gray-700">
                    Holiday name *
                  </span>
                  <input
                    autoFocus
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="h-11 w-full rounded-lg border border-gray-300 px-3 text-gray-900"
                  />
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-medium text-gray-700">
                    Date *
                  </span>
                  <DateInput
                    value={form.holiday_date}
                    onChange={(value) =>
                      setForm({ ...form, holiday_date: value })
                    }
                    className="h-11 w-full rounded-lg border border-gray-300 px-3 text-gray-900"
                  />
                </label>
                <label className="sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-medium text-gray-700">
                    Description
                  </span>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
                  />
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={form.is_recurring}
                    onChange={(e) =>
                      setForm({ ...form, is_recurring: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-gray-300"
                  />{" "}
                  Repeat every year
                </label>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-gray-950 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {saving ? "Saving…" : "Save Holiday"}
                  </button>
                </div>
              </form>
            </section>
          )}
          {loading ? (
            <div className="rounded-2xl border border-gray-200 bg-white px-6 py-14 text-center text-sm text-gray-500">
              Loading holidays…
            </div>
          ) : rows.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white px-6 py-14 text-center">
              <CalendarDays className="mx-auto h-10 w-10 text-gray-300" />
              <p className="mt-3 font-medium text-gray-700">
                No holidays added.
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Add the restaurant’s first holiday to start the calendar.
              </p>
            </div>
          ) : (
            <>
              <HolidayTable title="Upcoming holidays" data={upcoming} />
              <HolidayTable title="Past holidays" data={past} quiet />
            </>
          )}
        </div>
      </main>
    </AdminLayout>
  );
}
