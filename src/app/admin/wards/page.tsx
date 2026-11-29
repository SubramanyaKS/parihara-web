"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, ShieldAlert, Trash2, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type { WardResponseDTO } from "@/types/api";

export default function AdminWardsPage() {
  const { isAdmin } = useAuth();
  const [wards, setWards] = useState<WardResponseDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<WardResponseDTO | null>(null);
  const [form, setForm] = useState({
    name: "",
    city: "",
    state: "",
    councillorName: "",
    councillorContact: "",
  });
  const [saving, setSaving] = useState(false);

  const loadWards = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get<WardResponseDTO[]>("/api/v1/wards/all");
      setWards(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) loadWards();
  }, [isAdmin, loadWards]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      name: "",
      city: "",
      state: "",
      councillorName: "",
      councillorContact: "",
    });
    setShowModal(true);
  };

  const openEdit = (w: WardResponseDTO) => {
    setEditing(w);
    setForm({
      name: w.name,
      city: w.city,
      state: w.state,
      councillorName: w.councillorName || "",
      councillorContact: w.councillorContact || "",
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      councillorName: form.councillorName.trim() || null,
      councillorContact: form.councillorContact.trim() || null,
    };
    try {
      if (editing) {
        await api.put(`/api/v1/wards/admin/${editing.id}`, payload);
      } else {
        await api.post("/api/v1/wards/admin/add", payload);
      }
      setShowModal(false);
      loadWards();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this ward?")) return;
    await api.delete(`/api/v1/wards/admin/${id}`);
    setWards((prev) => prev.filter((w) => w.id !== id));
  };

  return (
    <AppShell>
      {!isAdmin ? (
        <div className="mx-auto max-w-lg rounded-xl border border-amber-200 bg-amber-50 p-6 text-center text-sm text-amber-800">
          <ShieldAlert className="mx-auto mb-2 h-6 w-6" />
          Admin privileges required.
        </div>
      ) : (
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Wards</h1>
              <p className="text-sm text-slate-500">
                Manage municipal wards and councillor contacts
              </p>
            </div>
            <button
              onClick={openAdd}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Add Ward
            </button>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Ward Name</th>
                  <th className="px-4 py-3">City / State</th>
                  <th className="px-4 py-3">Councillor</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-slate-400">
                      Loading wards...
                    </td>
                  </tr>
                ) : wards.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-slate-500">
                      No wards configured yet.
                    </td>
                  </tr>
                ) : (
                  wards.map((w) => (
                    <tr key={w.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        {w.name}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {w.city}, {w.state}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {w.councillorName ? (
                          <div>
                            <p className="font-medium text-slate-800">
                              {w.councillorName}
                            </p>
                            {w.councillorContact && (
                              <p className="text-slate-400">{w.councillorContact}</p>
                            )}
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex gap-1">
                          <button
                            onClick={() => openEdit(w)}
                            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(w.id)}
                            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {editing ? "Edit Ward" : "Add Ward"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Ward Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ward 12 - Indiranagar"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    City *
                  </label>
                  <input
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="Bengaluru"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    State *
                  </label>
                  <input
                    required
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    placeholder="Karnataka"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Councillor Name
                  </label>
                  <input
                    value={form.councillorName}
                    onChange={(e) =>
                      setForm({ ...form, councillorName: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Councillor Contact
                  </label>
                  <input
                    value={form.councillorContact}
                    onChange={(e) =>
                      setForm({ ...form, councillorContact: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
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
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
