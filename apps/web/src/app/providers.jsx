"use client";
import { Suspense } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { queryClientInstance } from "@/lib/query-client";
import { AuthProvider } from "@/lib/AuthContext";
import { Toaster as Sonner } from "@/components/ui/sonner";

export default function Providers({ children }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <QueryClientProvider client={queryClientInstance}>
        <AuthProvider>
          <Suspense>{children}</Suspense>
        </AuthProvider>
        <Sonner />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
