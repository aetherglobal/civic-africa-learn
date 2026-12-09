"use client";
import { formatDate } from "@/lib/utils";
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api } from "@/api/client";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AuthShell, TEXT_BUTTON } from "@/components/auth/AuthShell";
import { Properties } from "@/components/app/kit";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ShieldX, Verified } from "@/components/icons";

export default function Verify() {
  const params = useSearchParams();
  const [code, setCode] = useState(params.get("code") || "");
  // A shared link (/verify?code=…) checks straight away: the person opening it came to see the answer.
  const [checking, setChecking] = useState(params.get("code")?.trim() || "");
  const {
    data: cert,
    error,
    isFetching: busy,
  } = useQuery({
    queryKey: ["verify", checking],
    queryFn: () => api.verifyCertificate(checking),
    enabled: !!checking,
    retry: false,
    staleTime: Infinity,
  });
  const state = cert ? { ok: true, cert } : error?.status === 404 ? { ok: false } : null;

  return (
    <AuthShell
      aside={
        <Link href="/" className={TEXT_BUTTON}>
          Home
        </Link>
      }
      title="Verify a certificate"
      description="Enter the code printed on an Africa Civic Commons certificate to confirm it is genuine."
      footer=""
    >
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (code.trim() && !busy) setChecking(code.trim());
        }}
      >
        <div className="space-y-2">
          <Label htmlFor="code">Verification code</Label>
          <Input
            id="code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="ACC-XXXX-XXXX-XXXX"
            className="font-mono"
          />
        </div>
        <Button type="submit" className="w-full" disabled={!code.trim() || busy}>
          {busy && <Loader2 className="animate-spin" />}
          {busy ? "Checking…" : "Verify"}
        </Button>
      </form>
      {state?.ok && (
        <div className="animate-rise space-y-4 rounded-xs border p-4" role="status">
          <p className="flex items-center gap-2 text-sm font-semibold text-brand">
            <Verified className="size-4" /> Valid certificate
          </p>
          <Properties
            items={[
              ["Learner", state.cert.learner_name],
              ["Course", state.cert.course_title],
              ["Issued", formatDate(state.cert.issued_on)],
            ]}
          />
        </div>
      )}
      {error && error.status !== 404 && (
        <Alert variant="destructive">
          <ShieldX />
          <AlertTitle>Could not check that code</AlertTitle>
          <AlertDescription>Please try again in a moment.</AlertDescription>
        </Alert>
      )}
      {state && !state.ok && (
        <Alert variant="destructive">
          <ShieldX />
          <AlertTitle>No certificate found</AlertTitle>
          <AlertDescription>Check the code for typos. Codes look like ACC-XXXX-XXXX-XXXX.</AlertDescription>
        </Alert>
      )}
    </AuthShell>
  );
}
