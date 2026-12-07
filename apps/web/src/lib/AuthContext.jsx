"use client";
import React, { createContext, useContext } from "react";
import { useAuth as useClerkAuth, useClerk } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { isLoaded, isSignedIn, userId } = useClerkAuth();
  const { signOut } = useClerk();
  const {
    data: user = null,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["me", userId],
    enabled: !!isSignedIn,
    queryFn: api.me,
  });

  const isLoadingAuth = !isLoaded || (isSignedIn && isLoading);

  return (
    <AuthContext.Provider
      value={{
        user: isSignedIn ? user : null,
        isAuthenticated: !!isSignedIn,
        isLoadingAuth,
        logout: () => signOut({ redirectUrl: "/" }),
        refreshUser: refetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
};
