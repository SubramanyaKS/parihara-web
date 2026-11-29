"use client";

import type { ComplaintStatus, Severity } from "@/types/api";

const STATUS_STYLES: Record<ComplaintStatus, string> = {
  SUBMITTED: "bg-slate-100 text-slate-700 border-slate-200",
  ACKNOWLEDGED: "bg-sky-100 text-sky-800 border-sky-200",
  ASSIGNED: "bg-indigo-100 text-indigo-800 border-indigo-200",
  IN_PROGRESS: "bg-amber-100 text-amber-800 border-amber-200",
  RESOLVED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  REJECTED: "bg-rose-100 text-rose-800 border-rose-200",
};

const SEVERITY_STYLES: Record<Severity, string> = {
  LOW: "bg-emerald-50 text-emerald-700 border-emerald-200",
  MEDIUM: "bg-amber-50 text-amber-700 border-amber-200",
  HIGH: "bg-rose-50 text-rose-700 border-rose-200",
};

export function StatusBadge({ status }: { status: ComplaintStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        STATUS_STYLES[status] || "bg-slate-100 text-slate-700"
      }`}
    >
      {status.replace("_", " ")}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        SEVERITY_STYLES[severity] || "bg-slate-100 text-slate-700"
      }`}
    >
      {severity}
    </span>
  );
}

export function SlaBadge({
  slaDeadline,
  status,
}: {
  slaDeadline: string | null;
  status: ComplaintStatus;
}) {
  if (!slaDeadline || status === "RESOLVED" || status === "REJECTED") {
    return <span className="text-xs text-slate-400">—</span>;
  }

  const deadline = new Date(slaDeadline).getTime();
  const diffHours = Math.round((deadline - Date.now()) / (1000 * 60 * 60));

  if (diffHours < 0) {
    return (
      <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
        Overdue by {Math.abs(diffHours)}h
      </span>
    );
  }

  if (diffHours <= 12) {
    return (
      <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
        Due in {diffHours}h
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600">
      Due in {diffHours}h
    </span>
  );
}
