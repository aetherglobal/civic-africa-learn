"use client";
import { HandleSSOCallback } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Loader2 } from "@/components/icons";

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
      <Loader2 className="size-6 animate-spin text-muted-foreground" />
      <HandleSSOCallback
        navigateToApp={go("/dashboard")}
        navigateToSignIn={go("/login")}
        navigateToSignUp={go("/register")}
      />
    </div>
  );
}
