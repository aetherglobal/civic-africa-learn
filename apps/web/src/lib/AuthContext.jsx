"use client";
import { useAuth as useClerkAuth, useClerk } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";

// The signed-in learner's profile. TanStack Query shares one cached /api/me request across callers,
// so no context provider is needed.
export function useAuth() {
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

  return {
    user: isSignedIn ? user : null,
    isAuthenticated: !!isSignedIn,
    isLoadingAuth: !isLoaded || (isSignedIn && isLoading),
    logout: () => signOut({ redirectUrl: "/" }),
    refreshUser: refetch,
  };
}
