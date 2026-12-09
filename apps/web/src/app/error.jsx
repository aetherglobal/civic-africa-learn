"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Error({ reset }) {
  return (
    <div className="flex min-h-svh items-start justify-center bg-mist px-5 pt-[18vh] text-sm">
      <div className="w-full max-w-[360px] space-y-3">
        <p className="text-xs tabular-nums text-muted-foreground">Error</p>
        <h1 className="text-3xl font-bold tracking-tight">Something went wrong</h1>
        <p className="text-muted-foreground">
          Try again. If it keeps happening,{" "}
          <Link href="/#contact" className="underline underline-offset-2">
            let us know
          </Link>
          .
        </p>
        <div className="flex gap-2 pt-2">
          <Button onClick={reset}>Try again</Button>
          <Button asChild variant="ghost">
            <Link href="/">Home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
