"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AxiosError } from "axios";
import { Plus, RefreshCw, ShieldAlert, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type {
  ApiErrorResponse,
  DepartmentResponseDTO,
  PaginatedResponse,
  UserResponseDTO,
  UserRole,
  WardResponseDTO,
} from "@/types/api";

const ROLES: UserRole[] = ["USER", "OFFICER", "ADMIN"];

export default function AdminOfficersPage() {
  const { isAdmin, user: currentUser } = useAuth();

  const [data, setData] = useState<PaginatedResponse<UserResponseDTO> | null>(null);
  const [departments, setDepartments] = useState<DepartmentResponseDTO[]>([]);
  const [wards, setWards] = useState<WardResponseDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageNo, setPageNo] = useState(1);
  const [error, setError] = useState<string | null>(null);

  // Create officer modal
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    userName: "",
    emailId: "",
    phoneNumber: "",
    password: "",
    departmentId: "",
    wardId: "",
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: res } = await api.get<PaginatedResponse<UserResponseDTO>>(
        "/api/v1/auth/users/admin/all",
        { params: { pageNo, pageSize: 10, sortBy: "userName", sortDir: "ASC" } }
      );
      setData(res);
    } catch {
      setError("Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [pageNo]);

  useEffect(() => {
    if (!isAdmin) return;
    fetchUsers();
    Promise.all([
      api.get<DepartmentResponseDTO[]>("/api/v1/departments/all"),
      api.get<WardResponseDTO[]>("/api/v1/wards/all"),
    ])
      .then(([dRes, wRes]) => {
        setDepartments(dRes.data);
        setWards(wRes.data);
      })
      .catch(() => {});
  }, [isAdmin, fetchUsers]);

  const handleCreateOfficer = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      await api.post("/api/v1/auth/users/admin/officers", {
        userName: form.userName.trim(),
        emailId: form.emailId.trim(),
        phoneNumber: form.phoneNumber.trim(),
        password: form.password,
        departmentId: form.departmentId || null,
        wardId: form.wardId || null,
      });
      setShowModal(false);
      setForm({
        userName: "",
        emailId: "",
        phoneNumber: "",
        password: "",
        departmentId: "",
        wardId: "",
      });
      fetchUsers();
    } catch (err) {
      if (err instanceof AxiosError) {
        const apiErr = err.response?.data as ApiErrorResponse | undefined;
        setFormError(apiErr?.message || "Failed to create officer.");
      } else {
        setFormError("Failed to create officer.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (userId: string, role: UserRole) => {
    try {
      const { data: updated } = await api.patch<UserResponseDTO>(
        `/api/v1/auth/users/admin/${userId}/role`,
        { role }
      );
      setData((prev) =>
        prev
          ? {
              ...prev,
              content: prev.content.map((u) => (u.userId === userId ? updated : u)),
            }
          : prev
      );
    } catch {
      setError("Unable to update user role.");
    }
  };

  const handleStatusToggle = async (userId: string, enabled: boolean) => {
    try {
      const { data: updated } = await api.patch<UserResponseDTO>(
        `/api/v1/auth/users/admin/${userId}/status`,
        { enabled }
      );
      setData((prev) =>
        prev
          ? {
              ...prev,
              content: prev.content.map((u) => (u.userId === userId ? updated : u)),
            }
          : prev
      );
    } catch {
      setError("Unable to update user status.");
    }
  };

  return (
    <AppShell>
      {!isAdmin ? (
        <div className="mx-auto max-w-lg rounded-xl border border-amber-200 bg-amber-50 p-6 text-center text-sm text-amber-800">
          <ShieldAlert className="mx-auto mb-2 h-6 w-6" />
          Admin privileges are required to manage users and officers.
        </div>
      ) : (
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Officers & Users</h1>
              <p className="text-sm text-slate-500">
                Create officer accounts, manage roles, and enable or disable access
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={fetchUsers}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </button>
              <button
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Create Officer
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Department / Ward</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                        Loading users...
                      </td>
                    </tr>
                  ) : !data || data.content.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                        No users found.
                      </td>
                    </tr>
                  ) : (
                    data.content.map((u) => {
                      const isSelf = u.userId === currentUser?.userId;
                      return (
                        <tr key={u.userId} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3.5">
                            <p className="font-semibold text-slate-900">
                              {u.userName}{" "}
                              {isSelf && (
                                <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-slate-500">{u.emailId}</p>
                          </td>
                          <td className="px-4 py-3.5 text-slate-600">{u.phoneNumber}</td>
                          <td className="px-4 py-3.5 text-xs text-slate-600">
                            {u.departmentName || u.wardName ? (
                              <span>
                                {u.departmentName || "—"} / {u.wardName || "—"}
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <select
                              value={u.role}
                              disabled={isSelf}
                              onChange={(e) =>
                                handleRoleChange(u.userId, e.target.value as UserRole)
                              }
                              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 disabled:opacity-50"
                            >
                              {ROLES.map((r) => (
                                <option key={r} value={r}>
                                  {r}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3.5">
                            <button
                              disabled={isSelf}
                              onClick={() => handleStatusToggle(u.userId, !u.enabled)}
                              className={`rounded-full border px-3 py-1 text-xs font-semibold transition disabled:opacity-50 ${
                                u.enabled
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                  : "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                              }`}
                            >
                              {u.enabled ? "Active" : "Disabled"}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {data && data.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-600">
                <span>
                  Page {data.pageNo} of {data.totalPages} ({data.totalElements} total)
                </span>
                <div className="flex gap-2">
                  <button
                    disabled={!data.hasPreviousPage}
                    onClick={() => setPageNo((p) => Math.max(1, p - 1))}
                    className="rounded-md border border-slate-200 px-3 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    disabled={!data.hasNextPage}
                    onClick={() => setPageNo((p) => p + 1)}
                    className="rounded-md border border-slate-200 px-3 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Officer Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Create Officer Account</h2>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateOfficer} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Username *
                </label>
                <input
                  required
                  value={form.userName}
                  onChange={(e) => setForm({ ...form, userName: e.target.value })}
                  placeholder="officer_ward12"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={form.emailId}
                    onChange={(e) => setForm({ ...form, emailId: e.target.value })}
                    placeholder="officer@parihara.local"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Phone (10 digits) *
                  </label>
                  <input
                    required
                    pattern="^[0-9]{10}$"
                    value={form.phoneNumber}
                    onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                    placeholder="9876543210"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Password (min 8 chars) *
                </label>
                <input
                  required
                  minLength={8}
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Department
                  </label>
                  <select
                    value={form.departmentId}
                    onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900"
                  >
                    <option value="">None</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Ward
                  </label>
                  <select
                    value={form.wardId}
                    onChange={(e) => setForm({ ...form, wardId: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900"
                  >
                    <option value="">None</option>
                    {wards.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving ? "Creating..." : "Create Officer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
