"use client";

import React, { useState } from "react";
import { AxiosError } from "axios";
import { Camera, KeyRound, LogOut, Save, User as UserIcon } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type { ApiErrorResponse } from "@/types/api";

export default function ProfilePage() {
  const { user, refreshUser, logoutAll } = useAuth();

  const [emailId, setEmailId] = useState(user?.emailId || "");
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || "");
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwdMsg, setPwdMsg] = useState<string | null>(null);
  const [pwdErr, setPwdErr] = useState<string | null>(null);
  const [savingPwd, setSavingPwd] = useState(false);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);
    setSavingProfile(true);
    try {
      await api.patch("/api/v1/auth/users/me", {
        emailId: emailId.trim(),
        phoneNumber: phoneNumber.trim(),
      });
      await refreshUser();
      setProfileMsg("Profile updated successfully.");
    } catch (err) {
      if (err instanceof AxiosError) {
        const apiErr = err.response?.data as ApiErrorResponse | undefined;
        setProfileErr(apiErr?.message || "Failed to update profile.");
      } else {
        setProfileErr("Failed to update profile.");
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    setProfileErr(null);
    try {
      const formData = new FormData();
      formData.append("image", file);
      await api.post("/api/v1/auth/users/me/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await refreshUser();
      setProfileMsg("Profile photo updated.");
    } catch {
      setProfileErr("Failed to upload avatar image.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    setPwdErr(null);
    setSavingPwd(true);
    try {
      await api.post("/api/v1/auth/users/change-password", {
        currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setPwdMsg("Password changed successfully.");
    } catch (err) {
      if (err instanceof AxiosError) {
        const apiErr = err.response?.data as ApiErrorResponse | undefined;
        setPwdErr(apiErr?.message || "Failed to change password.");
      } else {
        setPwdErr("Failed to change password.");
      }
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
          <p className="text-sm text-slate-500">
            Manage your account details, avatar, and security settings
          </p>
        </div>

        {/* Profile & Avatar Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-6 flex items-center gap-4">
            <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-indigo-50 text-indigo-600">
              {user?.profileUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.profileUrl}
                  alt={user.userName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserIcon className="h-8 w-8" />
              )}
            </div>
            <div>
              <p className="text-lg font-bold text-slate-900">{user?.userName}</p>
              <p className="text-xs text-slate-500">
                {user?.role}
                {user?.departmentName ? ` • ${user.departmentName}` : ""}
                {user?.wardName ? ` • ${user.wardName}` : ""}
              </p>
              <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50">
                <Camera className="h-3.5 w-3.5" />
                {uploadingAvatar ? "Uploading..." : "Change Photo"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
              </label>
            </div>
          </div>

          {profileMsg && (
            <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
              {profileMsg}
            </div>
          )}
          {profileErr && (
            <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              {profileErr}
            </div>
          )}

          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={emailId}
                  onChange={(e) => setEmailId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Phone Number (10 digits)
                </label>
                <input
                  required
                  pattern="^[0-9]{10}$"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {savingProfile ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>

        {/* Change Password Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">Change Password</h2>
          </div>

          {pwdMsg && (
            <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
              {pwdMsg}
            </div>
          )}
          {pwdErr && (
            <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              {pwdErr}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  New Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingPwd}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {savingPwd ? "Updating..." : "Update Password"}
            </button>
          </form>
        </div>

        {/* Sessions Card */}
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50/40 p-5">
          <div>
            <p className="text-sm font-bold text-rose-900">Sign Out All Devices</p>
            <p className="text-xs text-rose-700">
              Revokes all active refresh tokens across every browser and device.
            </p>
          </div>
          <button
            onClick={logoutAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout All
          </button>
        </div>
      </div>
    </AppShell>
  );
}
