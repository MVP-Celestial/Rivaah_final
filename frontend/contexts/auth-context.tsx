"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { authApi } from "@/lib/api";

interface User {
  id: string;
  email: string;
  name: string;
  role?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  signup: (
    name: string,
    email: string,
    password: string,
    phone?: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    const token = localStorage.getItem("auth_token");
    console.log("[Auth] Checking auth, token exists:", !!token);

    if (!token) {
      setIsLoading(false);
      return;
    }

    const response = await authApi.getMe();
    console.log("[Auth] getMe response:", response);

    if (response.data?.user) {
      setUser(response.data.user);
      console.log("[Auth] User set:", response.data.user);
    } else {
      console.log("[Auth] Removing invalid token");
      localStorage.removeItem("auth_token");
      setUser(null);
    }

    setIsLoading(false);
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (email: string, password: string) => {
    console.log("[Auth] Attempting login for:", email);
    const response = await authApi.login({ email, password });
    console.log("[Auth] Login response:", response);

    if (response.error) {
      return { success: false, error: response.error };
    }

    if (response.data) {
      console.log("[Auth] Storing token:", response.data.access_token);
      localStorage.setItem("auth_token", response.data.access_token);
      setUser(response.data.user);
      return { success: true };
    }

    return { success: false, error: "Unknown error" };
  };

  const signup = async (
    name: string,
    email: string,
    password: string,
    phone?: string
  ) => {
    console.log("[Auth] Attempting signup for:", email);
    const response = await authApi.signup({
      name,
      email,
      password,
      phone,
    });
    console.log("[Auth] Signup response:", response);

    if (response.error) {
      return { success: false, error: response.error };
    }

    if (response.data?.access_token) {
      console.log("[Auth] Storing token after signup:", response.data.access_token);
      localStorage.setItem("auth_token", response.data.access_token);
      setUser(response.data.user);
      return { success: true };
    }

    return { success: true };
  };

  const logout = () => {
    console.log("[Auth] Logging out");
    localStorage.removeItem("auth_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}