"use client";
import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import CertificateView from "@/components/certificates/CertificateView";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, Link2 } from "@/components/icons";
import { Notice, Page } from "@/components/app/kit";
import { toast } from "sonner";

export default function CertificateDetail() {
  const { id } = useParams();
  const { data: cert, isLoading } = useQuery({
    queryKey: ["certificate", id],
    queryFn: () => api.entities.Certificate.get(id),
  });

  const crumbs = [
    { label: "Certificates", href: "/certificates" },
    { label: cert?.course_title || (isLoading ? "…" : "Not found") },
  ];
  if (isLoading)
    return (
      <Page crumbs={crumbs}>
        <Skeleton className="aspect-[1000/707] w-full max-w-[1000px]" />
      </Page>
    );
  if (!cert) {
    return (
      <Page crumbs={crumbs}>
        <Notice
          title="Certificate not found"
          action={
            <Button asChild variant="outline">
              <Link href="/certificates">All certificates</Link>
            </Button>
          }
        >
          Check the link, or find it in your certificates.
        </Notice>
      </Page>
    );
  }

  const share = async () => {
    const url = `${window.location.origin}/verify?code=${cert.verification_code}`;
    await navigator.clipboard.writeText(url);
    toast.success("Verification link copied");
  };

  return (
    <Page
      crumbs={crumbs}
      className="print:block"
      actions={
        <div className="flex items-center gap-1.5 print:hidden">
          <Button variant="ghost" size="sm" onClick={share}>
            <Link2 /> <span className="hidden sm:inline">Copy link</span>
          </Button>
          {/* The print dialog's "Save as PDF" gives a sharper, text-selectable PDF than rasterising the page. */}
          <Button size="sm" onClick={() => window.print()}>
            <Download /> Print or save PDF
          </Button>
        </div>
      }
    >
      <div>
        <div className="no-scrollbar overflow-x-auto rounded-xs bg-mist p-4 md:p-10 print:bg-transparent print:p-0">
          <div
            className="mx-auto shadow-[0_0_0_1px_hsl(var(--border)),0_12px_32px_-12px_hsl(150_8%_9%/0.18)] print:shadow-none"
            style={{ width: 1000 }}
          >
            <CertificateView cert={cert} />
          </div>
        </div>
      </div>
    </Page>
  );
}
