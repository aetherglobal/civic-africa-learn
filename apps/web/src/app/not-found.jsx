import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-svh items-start justify-center bg-mist px-5 pt-[18vh] text-sm">
      <div className="w-full max-w-[360px] space-y-3">
        <p className="text-xs tabular-nums text-muted-foreground">404</p>
        <h1 className="text-3xl font-bold tracking-tight">Page not found</h1>
        <p className="text-muted-foreground">The link may be wrong, or the page has moved.</p>
        <div className="flex gap-2 pt-2">
          <Button asChild>
            <Link href="/dashboard">Go to your dashboard</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/">Home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
