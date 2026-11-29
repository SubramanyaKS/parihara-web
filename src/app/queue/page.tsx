"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, RefreshCw, ThumbsUp } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SeverityBadge, SlaBadge, StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import type {
  ComplaintResponseDTO,
  ComplaintStatus,
  PaginatedResponse,
  Severity,
} from "@/types/api";

const STATUSES: ComplaintStatus[] = [
  "SUBMITTED",
  "ACKNOWLEDGED",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
];

const SEVERITIES: Severity[] = ["HIGH", "MEDIUM", "LOW"];

export default function OfficerQueuePage() {
  const [data, setData] = useState<PaginatedResponse<ComplaintResponseDTO> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [status, setStatus] = useState<string>("");
  const [severity, setSeverity] = useState<string>("");
  const [pageNo, setPageNo] = useState(1);

  const fetchQueue = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: res } = await api.get<PaginatedResponse<ComplaintResponseDTO>>(
        "/api/v1/complaint/assigned-to-me",
        {
          params: {
            ...(status ? { status } : {}),
            ...(severity ? { severity } : {}),
            pageNo,
            pageSize: 10,
            sortBy: "slaDeadline",
            sortDir: "ASC",
          },
        }
      );
      setData(res);
    } catch {
      setError("Failed to load your assigned complaints.");
    } finally {
      setLoading(false);
    }
  }, [status, severity, pageNo]);

  useEffect(() => {
    fetchQueue();
  }, [fetchQueue]);

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">My Assigned Queue</h1>
            <p className="text-sm text-slate-500">
              Tickets assigned to you, sorted by earliest SLA deadline
            </p>
          </div>
          <button
            onClick={fetchQueue}
            className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs hover:bg-slate-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPageNo(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace("_", " ")}
              </option>
            ))}
          </select>

          <select
            value={severity}
            onChange={(e) => {
              setSeverity(e.target.value);
              setPageNo(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Severities</option>
            {SEVERITIES.map((sev) => (
              <option key={sev} value={sev}>
                {sev}
              </option>
            ))}
          </select>

          {(status || severity) && (
            <button
              onClick={() => {
                setStatus("");
                setSeverity("");
                setPageNo(1);
              }}
              className="text-sm font-medium text-indigo-600 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        )}

        {/* Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Complaint</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Severity</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">SLA</th>
                  <th className="px-4 py-3">Upvotes</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                      Loading queue...
                    </td>
                  </tr>
                ) : !data || data.content.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                      No complaints currently assigned to you.
                    </td>
                  </tr>
                ) : (
                  data.content.map((item) => (
                    <tr key={item.complaintId} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900">{item.title}</p>
                        <p className="text-xs text-slate-500">{item.location}</p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">{item.categoryName}</td>
                      <td className="px-4 py-3.5">
                        <SeverityBadge severity={item.severity} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-4 py-3.5">
                        <SlaBadge slaDeadline={item.slaDeadline} status={item.status} />
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1 text-slate-600">
                          <ThumbsUp className="h-3.5 w-3.5" />
                          {item.upvoteCount}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          href={`/complaints/${item.complaintId}`}
                          className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-800"
                        >
                          Inspect
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))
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
    </AppShell>
  );
}
