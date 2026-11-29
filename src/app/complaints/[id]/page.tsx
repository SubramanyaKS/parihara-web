"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  MessageSquare,
  Send,
  Star,
  ThumbsUp,
  Upload,
  User as UserIcon,
  UserPlus,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SeverityBadge, SlaBadge, StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type {
  ComplaintCommentResponseDTO,
  ComplaintResponseDTO,
  ComplaintStatus,
  ComplaintStatusHistoryResponseDTO,
  PaginatedResponse,
  UserResponseDTO,
} from "@/types/api";

const STATUSES: ComplaintStatus[] = [
  "SUBMITTED",
  "ACKNOWLEDGED",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
];

export default function ComplaintDetailPage() {
  const params = useParams<{ id: string }>();
  const complaintId = params?.id;
  const { isAdmin } = useAuth();

  const [complaint, setComplaint] = useState<ComplaintResponseDTO | null>(null);
  const [history, setHistory] = useState<ComplaintStatusHistoryResponseDTO[]>([]);
  const [comments, setComments] = useState<ComplaintCommentResponseDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"comments" | "history">("comments");

  // Status update
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Comment form
  const [commentText, setCommentText] = useState("");
  const [postingComment, setPostingComment] = useState(false);

  // Resolve modal
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [resolveNote, setResolveNote] = useState("");
  const [resolveFile, setResolveFile] = useState<File | null>(null);
  const [resolving, setResolving] = useState(false);

  // Assign Officer modal (ADMIN only)
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [officers, setOfficers] = useState<UserResponseDTO[]>([]);
  const [selectedOfficerId, setSelectedOfficerId] = useState("");
  const [assignNote, setAssignNote] = useState("");
  const [assigning, setAssigning] = useState(false);

  const loadAll = useCallback(async () => {
    if (!complaintId) return;
    setLoading(true);
    setError(null);
    try {
      const [cRes, hRes, cmRes] = await Promise.all([
        api.get<ComplaintResponseDTO>(`/api/v1/complaint/${complaintId}`),
        api.get<ComplaintStatusHistoryResponseDTO[]>(
          `/api/v1/complaint/${complaintId}/history`
        ),
        api.get<ComplaintCommentResponseDTO[]>(
          `/api/v1/complaint/${complaintId}/comments`
        ),
      ]);
      setComplaint(cRes.data);
      setHistory(hRes.data);
      setComments(cmRes.data);
    } catch {
      setError("Unable to load complaint details.");
    } finally {
      setLoading(false);
    }
  }, [complaintId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openAssignModal = async () => {
    setShowAssignModal(true);
    setSelectedOfficerId(complaint?.assignedOfficerId || "");
    if (officers.length === 0) {
      try {
        const { data } = await api.get<PaginatedResponse<UserResponseDTO>>(
          "/api/v1/auth/users/admin/all",
          { params: { pageNo: 1, pageSize: 100 } }
        );
        setOfficers(
          data.content.filter(
            (u) => (u.role === "OFFICER" || u.role === "ADMIN") && u.enabled
          )
        );
      } catch {
        // handled silently
      }
    }
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint || !selectedOfficerId) return;
    setAssigning(true);
    try {
      const { data } = await api.patch<ComplaintResponseDTO>(
        `/api/v1/complaint/${complaint.complaintId}/assign`,
        {
          officerId: selectedOfficerId,
          note: assignNote.trim() || undefined,
        }
      );
      setComplaint(data);
      setShowAssignModal(false);
      setAssignNote("");
      const { data: hData } = await api.get<ComplaintStatusHistoryResponseDTO[]>(
        `/api/v1/complaint/${complaint.complaintId}/history`
      );
      setHistory(hData);
    } finally {
      setAssigning(false);
    }
  };

  const handleStatusChange = async (newStatus: ComplaintStatus) => {
    if (!complaint) return;
    setUpdatingStatus(true);
    try {
      const { data } = await api.patch<ComplaintResponseDTO>(
        `/api/v1/complaint/${complaint.complaintId}/status`,
        { status: newStatus }
      );
      setComplaint(data);
      const { data: hData } = await api.get<ComplaintStatusHistoryResponseDTO[]>(
        `/api/v1/complaint/${complaint.complaintId}/history`
      );
      setHistory(hData);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint || !commentText.trim()) return;
    setPostingComment(true);
    try {
      const { data } = await api.post<ComplaintCommentResponseDTO>(
        `/api/v1/complaint/${complaint.complaintId}/comments`,
        { message: commentText.trim() }
      );
      setComments((prev) => [...prev, data]);
      setCommentText("");
    } finally {
      setPostingComment(false);
    }
  };

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint) return;
    setResolving(true);
    try {
      const formData = new FormData();
      if (resolveNote.trim()) {
        formData.append("note", resolveNote.trim());
      }
      if (resolveFile) {
        formData.append("image", resolveFile);
      }

      const { data } = await api.post<ComplaintResponseDTO>(
        `/api/v1/complaint/${complaint.complaintId}/resolve`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setComplaint(data);
      setShowResolveModal(false);
      setResolveNote("");
      setResolveFile(null);

      const { data: hData } = await api.get<ComplaintStatusHistoryResponseDTO[]>(
        `/api/v1/complaint/${complaint.complaintId}/history`
      );
      setHistory(hData);
    } finally {
      setResolving(false);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <Link
          href="/queue"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Queue
        </Link>

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-slate-400">
            Loading complaint details...
          </div>
        ) : error || !complaint ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
            {error || "Complaint not found."}
          </div>
        ) : (
          <>
            {/* Header Card */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={complaint.status} />
                    <SeverityBadge severity={complaint.severity} />
                    <SlaBadge
                      slaDeadline={complaint.slaDeadline}
                      status={complaint.status}
                    />
                  </div>
                  <h1 className="text-2xl font-bold text-slate-900">
                    {complaint.title}
                  </h1>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {complaint.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <UserIcon className="h-3.5 w-3.5" />
                      Reported by {complaint.userName}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ThumbsUp className="h-3.5 w-3.5" />
                      {complaint.upvoteCount} upvotes
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2.5">
                  {isAdmin && (
                    <button
                      onClick={openAssignModal}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
                    >
                      <UserPlus className="h-4 w-4" />
                      {complaint.assignedOfficerId ? "Reassign" : "Assign Officer"}
                    </button>
                  )}

                  <select
                    value={complaint.status}
                    disabled={updatingStatus}
                    onChange={(e) =>
                      handleStatusChange(e.target.value as ComplaintStatus)
                    }
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:outline-none disabled:opacity-50"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.replace("_", " ")}
                      </option>
                    ))}
                  </select>

                  {complaint.status !== "RESOLVED" && (
                    <button
                      onClick={() => setShowResolveModal(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Resolve with Proof
                    </button>
                  )}
                </div>
              </div>

              <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {complaint.description}
              </p>

              {/* Metadata grid */}
              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-xs sm:grid-cols-4">
                <div>
                  <p className="text-slate-400">Category</p>
                  <p className="mt-0.5 font-semibold text-slate-800">
                    {complaint.categoryName}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Assigned Officer</p>
                  <p className="mt-0.5 font-semibold text-slate-800">
                    {complaint.assignedOfficerName || "Unassigned"}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Created</p>
                  <p className="mt-0.5 font-semibold text-slate-800">
                    {new Date(complaint.createdAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">GPS Location</p>
                  {complaint.latitude != null && complaint.longitude != null ? (
                    <a
                      href={`https://www.google.com/maps?q=${complaint.latitude},${complaint.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-0.5 inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline"
                    >
                      Open Map
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <p className="mt-0.5 text-slate-400">Not attached</p>
                  )}
                </div>
              </div>
            </div>

            {/* Photos Row */}
            {(complaint.imageUrl || complaint.resolutionImageUrl) && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {complaint.imageUrl && (
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Citizen Photo
                    </p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={complaint.imageUrl}
                      alt="Citizen complaint"
                      className="h-64 w-full rounded-lg object-cover"
                    />
                  </div>
                )}

                {complaint.resolutionImageUrl && (
                  <div className="overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                      Resolution Proof Photo
                    </p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={complaint.resolutionImageUrl}
                      alt="Resolution proof"
                      className="h-64 w-full rounded-lg object-cover"
                    />
                    {complaint.resolutionNote && (
                      <p className="mt-2 text-sm text-emerald-900">
                        {complaint.resolutionNote}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Citizen Feedback */}
            {complaint.rating != null && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-5">
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                  <span className="text-sm font-semibold text-slate-900">
                    Citizen Rating: {complaint.rating} / 5
                  </span>
                </div>
                {complaint.feedback && (
                  <p className="mt-1.5 text-sm text-slate-700">
                    &ldquo;{complaint.feedback}&rdquo;
                  </p>
                )}
              </div>
            )}

            {/* Tabs: Comments & Status History */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
              <div className="flex border-b border-slate-200 px-4">
                <button
                  onClick={() => setActiveTab("comments")}
                  className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                    activeTab === "comments"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <MessageSquare className="h-4 w-4" />
                  Comments ({comments.length})
                </button>
                <button
                  onClick={() => setActiveTab("history")}
                  className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                    activeTab === "history"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Clock className="h-4 w-4" />
                  Status Timeline ({history.length})
                </button>
              </div>

              <div className="p-5">
                {activeTab === "comments" ? (
                  <div className="space-y-4">
                    {comments.length === 0 ? (
                      <p className="text-sm text-slate-400">
                        No comments yet. Post an update for the citizen below.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {comments.map((cm) => (
                          <div
                            key={cm.commentId}
                            className={`rounded-lg border p-3.5 ${
                              cm.authorRole === "USER"
                                ? "border-slate-200 bg-slate-50"
                                : "border-indigo-100 bg-indigo-50/50"
                            }`}
                          >
                            <div className="mb-1 flex items-center justify-between text-xs">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-slate-900">
                                  {cm.authorName}
                                </span>
                                <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 border border-indigo-200">
                                  {cm.authorRole}
                                </span>
                              </div>
                              <span className="text-slate-400">
                                {new Date(cm.createdAt).toLocaleString()}
                              </span>
                            </div>
                            <p className="text-sm text-slate-700">{cm.message}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    <form onSubmit={handlePostComment} className="flex gap-2 pt-2">
                      <input
                        type="text"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Write an officer update or reply..."
                        className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={postingComment || !commentText.trim()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                      >
                        <Send className="h-4 w-4" />
                        Send
                      </button>
                    </form>
                  </div>
                ) : (
                  <ol className="space-y-4">
                    {history.length === 0 ? (
                      <p className="text-sm text-slate-400">No status history recorded.</p>
                    ) : (
                      history.map((h) => (
                        <li
                          key={h.id}
                          className="flex items-start justify-between gap-4 border-l-2 border-indigo-200 pl-4"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-sm">
                              {h.fromStatus && (
                                <>
                                  <StatusBadge status={h.fromStatus} />
                                  <span className="text-slate-400">→</span>
                                </>
                              )}
                              <StatusBadge status={h.toStatus} />
                            </div>
                            {h.note && (
                              <p className="mt-1 text-sm text-slate-700">{h.note}</p>
                            )}
                            <p className="mt-0.5 text-xs text-slate-400">
                              by {h.changedByName} ({h.changedByRole})
                            </p>
                          </div>
                          <span className="shrink-0 text-xs text-slate-400">
                            {new Date(h.createdAt).toLocaleString()}
                          </span>
                        </li>
                      ))
                    )}
                  </ol>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Assign Officer Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Assign Officer
              </h2>
              <button
                onClick={() => setShowAssignModal(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAssignSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Select Officer
                </label>
                <select
                  required
                  value={selectedOfficerId}
                  onChange={(e) => setSelectedOfficerId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="">-- Choose an officer --</option>
                  {officers.map((off) => (
                    <option key={off.userId} value={off.userId}>
                      {off.userName} ({off.role}
                      {off.departmentName ? ` • ${off.departmentName}` : ""}
                      {off.wardName ? ` • ${off.wardName}` : ""})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Assignment Note (optional)
                </label>
                <input
                  type="text"
                  value={assignNote}
                  onChange={(e) => setAssignNote(e.target.value)}
                  placeholder="e.g., Inspect by tomorrow morning"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assigning || !selectedOfficerId}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {assigning ? "Assigning..." : "Assign"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resolve with Proof Modal */}
      {showResolveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Resolve Complaint with Proof
              </h2>
              <button
                onClick={() => setShowResolveModal(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleResolveSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Resolution Note
                </label>
                <textarea
                  rows={3}
                  required
                  value={resolveNote}
                  onChange={(e) => setResolveNote(e.target.value)}
                  placeholder="Describe the work completed..."
                  className="w-full rounded-lg border border-slate-300 p-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Resolution Proof Photo (optional)
                </label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-600 hover:border-indigo-400 hover:bg-indigo-50/30">
                  <Upload className="h-4 w-4" />
                  <span>
                    {resolveFile ? resolveFile.name : "Choose proof image (max 10MB)"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setResolveFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowResolveModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resolving}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {resolving ? "Uploading..." : "Mark Resolved"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
