"use client";

import { useEffect, useMemo, useState } from "react";
import AdminLayout from "@/components/admin/admin-layout";
import { apiJson } from "@/lib/authed-fetch";
import { friendlyFromError, friendlyMessage } from "@/lib/friendly-message";
import { useToast } from "@/components/ui/toast";
import { useConfirm } from "@/components/ui/confirm";
import {
  Building2,
  BadgeCheck,
  Plus,
  Pencil,
  Power,
  Search,
  Trash2,
  X,
} from "lucide-react";

const EMPTY = {
  name: "",
  code: "",
  description: "",
  manager_id: "",
  department_id: "",
  is_active: true,
};

export default function HrmMasterDataPage({ kind }) {
  const isDepartment = kind === "departments";
  const config = isDepartment
    ? {
        title: "Departments",
        singular: "Department",
        endpoint: "/api/admin/hrm/departments",
        listKey: "departments",
        Icon: Building2,
        description: "Organise staff by the teams that run the restaurant.",
      }
    : {
        title: "Designations",
        singular: "Designation",
        endpoint: "/api/admin/hrm/designations",
        listKey: "designations",
        Icon: BadgeCheck,
        description: "Define staff job titles and connect them to departments.",
      };
  const { addToast } = useToast();
  const { confirm } = useConfirm();
  const [rows, setRows] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [query, setQuery] = useState("");

  const load = async () => {
    try {
      const tasks = [
        apiJson(config.endpoint),
        apiJson("/api/admin/hrm/options"),
      ];
      if (isDepartment) tasks.push(apiJson("/api/admin/employees"));
      const [data, options, employees] = await Promise.all(tasks);
      setRows(data[config.listKey] || []);
      setDepartments(options.departments || []);
      setStaff(employees?.employees || []);
    } catch (error) {
      addToast(friendlyFromError(error, "load_failed"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter(
      (row) =>
        !needle ||
        `${row.name} ${row.code || ""} ${row.department_name || ""}`
          .toLowerCase()
          .includes(needle),
    );
  }, [rows, query]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setFormOpen(true);
  };
  const openEdit = (row) => {
    setEditing(row);
    setForm({
      name: row.name || "",
      code: row.code || "",
      description: row.description || "",
      manager_id: row.manager_id || "",
      department_id: row.department_id || "",
      is_active: Number(row.is_active) === 1,
    });
    setFormOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) {
      addToast(
        friendlyMessage("validation", {
          description: `Enter a ${config.singular.toLowerCase()} name.`,
        }),
      );
      return;
    }
    if (!isDepartment && !form.department_id) {
      addToast(
        friendlyMessage("validation", {
          description: "Choose the department this designation belongs to.",
        }),
      );
      return;
    }
    setSaving(true);
    try {
      await apiJson(config.endpoint, {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify({ ...form, id: editing?.id || undefined }),
      });
      addToast(
        friendlyMessage("save_success", {
          description: `${config.singular} ${editing ? "updated" : "added"}.`,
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

  const toggle = async (row) => {
    const next = Number(row.is_active) !== 1;
    try {
      await apiJson(config.endpoint, {
        method: "PATCH",
        body: JSON.stringify({ id: row.id, is_active: next }),
      });
      addToast(
        friendlyMessage("save_success", {
          description: `${row.name} ${next ? "activated" : "deactivated"}.`,
        }),
      );
      await load();
    } catch (error) {
      addToast(friendlyFromError(error, "save_failed"));
    }
  };

  const remove = async (row) => {
    const ok = await confirm({
      title: `Delete ${row.name}?`,
      message: `This permanently deletes the unused ${config.singular.toLowerCase()}. Items assigned to staff must be deactivated instead.`,
      tone: "delete",
      confirmLabel: `Delete ${config.singular.toLowerCase()}`,
    });
    if (!ok) return;
    try {
      await apiJson(`${config.endpoint}?id=${row.id}`, { method: "DELETE" });
      addToast(
        friendlyMessage("delete_success", {
          description: `${row.name} was deleted.`,
        }),
      );
      await load();
    } catch (error) {
      addToast(friendlyFromError(error, "delete_failed"));
    }
  };

  return (
    <AdminLayout>
      <main className="min-h-full bg-gray-50 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl space-y-5">
          <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                {config.title}
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-gray-600">
                {config.description}
              </p>
            </div>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-gray-950 px-4 text-sm font-semibold text-white hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
            >
              <Plus className="h-4 w-4" /> Add {config.singular}
            </button>
          </header>

          {formOpen && (
            <section
              className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6"
              aria-label={`${editing ? "Edit" : "Add"} ${config.singular}`}
            >
              <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-gray-900">
                  {editing
                    ? `Edit ${config.singular}`
                    : `New ${config.singular}`}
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
              <form onSubmit={submit} className="grid gap-4 lg:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-gray-700">
                    Name *
                  </span>
                  <input
                    autoFocus
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="h-11 w-full rounded-lg border border-gray-300 px-3 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-200"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-gray-700">
                    Code
                  </span>
                  <input
                    value={form.code}
                    onChange={(e) =>
                      setForm({ ...form, code: e.target.value.toUpperCase() })
                    }
                    className="h-11 w-full rounded-lg border border-gray-300 px-3 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-200"
                    placeholder={isDepartment ? "e.g. OPS" : "e.g. HWAIT"}
                  />
                </label>
                {isDepartment ? (
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-gray-700">
                      Department manager
                    </span>
                    <select
                      value={form.manager_id}
                      onChange={(e) =>
                        setForm({ ...form, manager_id: e.target.value })
                      }
                      className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-gray-900"
                    >
                      <option value="">Not assigned</option>
                      {staff
                        .filter((s) => s.is_active)
                        .map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.full_name || s.username}
                          </option>
                        ))}
                    </select>
                  </label>
                ) : (
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-gray-700">
                      Department
                    </span>
                    <select
                      value={form.department_id}
                      onChange={(e) =>
                        setForm({ ...form, department_id: e.target.value })
                      }
                      className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-gray-900"
                    >
                      <option value="">Choose department</option>
                      {departments
                        .filter(
                          (d) =>
                            Number(d.is_active) === 1 ||
                            Number(d.id) === Number(form.department_id),
                        )
                        .map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                            {Number(d.is_active) === 1 ? "" : " (inactive)"}
                          </option>
                        ))}
                    </select>
                  </label>
                )}
                <label className="block lg:row-span-2">
                  <span className="mb-1.5 block text-sm font-medium text-gray-700">
                    Description
                  </span>
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-200"
                  />
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) =>
                      setForm({ ...form, is_active: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-gray-300"
                  />{" "}
                  Active and available for staff assignment
                </label>
                <div className="flex gap-3 lg:col-span-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-gray-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-black disabled:opacity-50"
                  >
                    {saving
                      ? "Saving…"
                      : editing
                        ? "Save Changes"
                        : `Create ${config.singular}`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          )}

          <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
            <div className="border-b border-gray-200 p-4">
              <label className="relative block max-w-md">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <span className="sr-only">
                  Search {config.title.toLowerCase()}
                </span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${config.title.toLowerCase()}…`}
                  className="h-10 w-full rounded-lg border border-gray-300 pl-9 pr-3 text-sm text-gray-900"
                />
              </label>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">
                      {config.singular}
                    </th>
                    <th className="px-5 py-3 font-semibold">
                      {isDepartment ? "Manager" : "Department"}
                    </th>
                    <th className="px-5 py-3 text-right font-semibold">
                      {isDepartment ? "Staff / Designations" : "Staff"}
                    </th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map((row) => (
                    <tr key={row.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {row.name}
                        </p>
                        <p className="mt-0.5 text-xs text-gray-500">
                          {row.code || "No code"}
                          {row.description ? ` · ${row.description}` : ""}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-gray-700">
                        {isDepartment
                          ? row.manager_name || "Not assigned"
                          : row.department_name || "Unassigned legacy item"}
                      </td>
                      <td className="px-5 py-4 text-right tabular-nums text-gray-700">
                        {isDepartment
                          ? `${row.staff_count || 0} / ${row.designation_count || 0}`
                          : row.staff_count || 0}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${Number(row.is_active) === 1 ? "border-emerald-200 text-emerald-800" : "border-gray-200 text-gray-600"}`}
                        >
                          {Number(row.is_active) === 1 ? "Active" : "Inactive"}
                        </span>
                      </td>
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
                            onClick={() => toggle(row)}
                            className={`rounded-lg p-2 ${Number(row.is_active) === 1 ? "text-amber-700 hover:bg-amber-50" : "text-emerald-700 hover:bg-emerald-50"}`}
                            aria-label={`${Number(row.is_active) === 1 ? "Deactivate" : "Activate"} ${row.name}`}
                          >
                            <Power className="h-4 w-4" />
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
            {!loading && filtered.length === 0 && (
              <div className="px-6 py-12 text-center">
                <config.Icon className="mx-auto h-10 w-10 text-gray-300" />
                <p className="mt-3 font-medium text-gray-700">
                  No {config.title.toLowerCase()} found.
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Add the first {config.singular.toLowerCase()} to start
                  organising staff.
                </p>
              </div>
            )}
            {loading && (
              <div className="px-6 py-12 text-center text-sm text-gray-500">
                Loading {config.title.toLowerCase()}…
              </div>
            )}
          </section>
        </div>
      </main>
    </AdminLayout>
  );
}
