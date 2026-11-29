"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  api,
  clearAuthSession,
  getStoredRefreshToken,
  getStoredToken,
  saveAuthSession,
  USER_KEY,
} from "@/lib/api";
import type { AuthResponseDTO, UserResponseDTO } from "@/types/api";

interface AuthContextValue {
  user: UserResponseDTO | null;
  loading: boolean;
  isAdmin: boolean;
  isOfficer: boolean;
  login: (userName: string, password: string) => Promise<void>;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserResponseDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = getStoredToken();
    const rawUser =
      typeof window !== "undefined" ? localStorage.getItem(USER_KEY) : null;

    if (token && rawUser) {
      try {
        const parsed = JSON.parse(rawUser) as UserResponseDTO;
        if (parsed.role === "OFFICER" || parsed.role === "ADMIN") {
          setUser(parsed);
        } else {
          clearAuthSession();
        }
      } catch {
        clearAuthSession();
      }
    }
    setLoading(false);
  }, []);

  const login = async (userName: string, password: string) => {
    const { data } = await api.post<AuthResponseDTO>(
      "/api/v1/auth/users/login",
      { userName, password }
    );

    if (data.user.role === "USER") {
      // Citizens use the Flutter mobile app; revoke the web session immediately
      try {
        await api.post("/api/v1/auth/users/logout", {
          refreshToken: data.refreshToken,
        });
      } catch {
        // ignore cleanup error
      }
      throw new Error(
        "Citizen accounts must use the Parihara Mobile App. This portal is for Officers and Admins only."
      );
    }

    saveAuthSession(data);
    setUser(data.user);
    router.replace("/dashboard");
  };

  const refreshUser = async () => {
    const { data } = await api.get<UserResponseDTO>("/api/v1/auth/users/me");
    setUser(data);
    if (typeof window !== "undefined") {
      localStorage.setItem(USER_KEY, JSON.stringify(data));
    }
  };

  const logout = async () => {
    const refreshToken = getStoredRefreshToken();
    if (refreshToken) {
      try {
        await api.post("/api/v1/auth/users/logout", { refreshToken });
      } catch {
        // continue clearing local state
      }
    }
    clearAuthSession();
    setUser(null);
    router.replace("/login");
  };

  const logoutAll = async () => {
    try {
      await api.post("/api/v1/auth/users/logout-all");
    } catch {
      // continue clearing local state
    }
    clearAuthSession();
    setUser(null);
    router.replace("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin: user?.role === "ADMIN",
        isOfficer: user?.role === "OFFICER",
        login,
        refreshUser,
        logout,
        logoutAll,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
