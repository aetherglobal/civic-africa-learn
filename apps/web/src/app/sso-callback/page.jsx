"use client";
import { HandleSSOCallback } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";

export default function Page() {
  const router = useRouter();
  const go =
    (to) =>
    ({ session, decorateUrl } = {}) => {
      if (session?.currentTask) return;
      const url = decorateUrl ? decorateUrl(to) : to;
      if (url.startsWith("http")) window.location.href = url;
      else router.push(url);
    };
  return (
    <div className="grid min-h-svh place-items-center bg-background">
      <div className="w-full max-w-sm space-y-3 px-6" aria-busy="true" aria-label="Signing you in">
        <Skeleton className="mx-auto size-10 rounded-full" />
        <Skeleton className="mx-auto h-5 w-40" />
        <Skeleton className="h-10 w-full" />
      </div>
      <HandleSSOCallback
        navigateToApp={go("/dashboard")}
        navigateToSignIn={go("/login")}
        navigateToSignUp={go("/register")}
      />
    </div>
  );
}
