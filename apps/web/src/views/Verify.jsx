"use client";
import { formatDate } from "@/lib/utils";
import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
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
  const [state, setState] = useState(null);
  const [busy, setBusy] = useState(false);

  const check = async () => {
    setBusy(true);
    try {
      setState({ ok: true, cert: await api.verifyCertificate(code.trim()) });
    } catch (e) {
      if (e.status === 404) setState({ ok: false });
      else toast.error("Could not check that code. Please try again.");
    } finally {
      setBusy(false);
    }
  };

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
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (code.trim() && !busy) check();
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
        <div className="animate-rise space-y-3 rounded-xs border p-4" role="status">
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
