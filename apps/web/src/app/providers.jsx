"use client";
import { Suspense } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { queryClientInstance } from "@/lib/query-client";
import { Toaster as Sonner } from "@/components/ui/sonner";

export default function Providers({ children }) {
  return (
    <ThemeProvider attribute="class" forcedTheme="light" disableTransitionOnChange>
      <QueryClientProvider client={queryClientInstance}>
        <Suspense>{children}</Suspense>
        <Sonner />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
