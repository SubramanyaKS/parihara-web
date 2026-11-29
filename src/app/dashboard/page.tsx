"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  RefreshCw,
  Star,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type { DashboardStatsResponseDTO } from "@/types/api";

function BarRow({
  label,
  value,
  max,
  colorClass,
}: {
  label: string;
  value: number;
  max: number;
  colorClass: string;
}) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="font-semibold text-slate-900">{value}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { isAdmin, user } = useAuth();
  const [stats, setStats] = useState<DashboardStatsResponseDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get<DashboardStatsResponseDTO>(
        "/api/v1/dashboard/stats"
      );
      setStats(data);
    } catch {
      setError("Unable to load dashboard analytics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const maxStatus = stats
    ? Math.max(1, ...Object.values(stats.complaintsByStatus))
    : 1;
  const maxCategory = stats
    ? Math.max(1, ...Object.values(stats.complaintsByCategory))
    : 1;

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {isAdmin ? "Admin Overview" : "Officer Dashboard"}
            </h1>
            <p className="text-sm text-slate-500">
              Welcome back, {user?.userName} —{" "}
              {isAdmin
                ? "platform-wide grievance metrics"
                : "metrics for complaints assigned to you"}
            </p>
          </div>
          <button
            onClick={fetchStats}
            className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading || !stats ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Total Complaints
                  </span>
                  <ClipboardList className="h-4 w-4 text-indigo-600" />
                </div>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {stats.totalComplaints}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {stats.openComplaints} currently open
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    In Progress
                  </span>
                  <Clock className="h-4 w-4 text-amber-500" />
                </div>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {stats.inProgressComplaints}
                </p>
                <p className="mt-1 text-xs text-slate-500">Actively being worked on</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Resolved
                  </span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {stats.resolvedComplaints}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {stats.totalComplaints > 0
                    ? `${Math.round(
                        (stats.resolvedComplaints / stats.totalComplaints) * 100
                      )}% resolution rate`
                    : "No tickets yet"}
                </p>
              </div>

              <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-5 shadow-xs">
                <div className="flex items-center justify-between text-rose-700">
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Overdue SLA
                  </span>
                  <AlertTriangle className="h-4 w-4 text-rose-600" />
                </div>
                <p className="mt-2 text-3xl font-bold text-rose-700">
                  {stats.overdueComplaints}
                </p>
                <p className="mt-1 text-xs text-rose-600">
                  Past deadline & still open
                </p>
              </div>
            </div>

            {/* Secondary KPIs */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                  Avg Citizen Rating
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {stats.averageRating != null ? `${stats.averageRating} / 5` : "—"}
                </p>
              </div>

              {isAdmin && (
                <>
                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <Users className="h-4 w-4 text-indigo-600" />
                      Total Registered Users
                    </div>
                    <p className="mt-2 text-2xl font-bold text-slate-900">
                      {stats.totalUsers}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <Users className="h-4 w-4 text-emerald-600" />
                      Active Officers
                    </div>
                    <p className="mt-2 text-2xl font-bold text-slate-900">
                      {stats.totalOfficers}
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Breakdowns */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
                <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-600">
                  Complaints by Status
                </h2>
                <div className="space-y-3">
                  {Object.entries(stats.complaintsByStatus).map(([status, count]) => (
                    <BarRow
                      key={status}
                      label={status.replace("_", " ")}
                      value={count}
                      max={maxStatus}
                      colorClass={
                        status === "RESOLVED"
                          ? "bg-emerald-500"
                          : status === "REJECTED"
                          ? "bg-rose-500"
                          : status === "IN_PROGRESS"
                          ? "bg-amber-500"
                          : "bg-indigo-500"
                      }
                    />
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
                <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-600">
                  Complaints by Category
                </h2>
                {Object.keys(stats.complaintsByCategory).length === 0 ? (
                  <p className="text-sm text-slate-400">No complaints recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {Object.entries(stats.complaintsByCategory).map(
                      ([cat, count]) => (
                        <BarRow
                          key={cat}
                          label={cat}
                          value={count}
                          max={maxCategory}
                          colorClass="bg-sky-500"
                        />
                      )
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Quick links */}
            <div className="flex flex-wrap gap-3">
              <Link
                href="/queue"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Open My Assigned Queue
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/complaints"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Browse All Complaints
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
