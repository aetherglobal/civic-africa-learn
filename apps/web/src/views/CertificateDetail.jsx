"use client";
import React, { useRef, useState } from "react";
import { useSize } from "@/hooks/use-size";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import CertificateView from "@/components/certificates/CertificateView";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, Link2, Loader2, Printer } from "@/components/icons";
import { downloadCertificatePdf } from "@/lib/certificate-pdf";
import { Notice, Page } from "@/components/app/kit";
import { toast } from "sonner";

// The design is a fixed 1000×707; scale it to fit the column on screen, full size when printed.
function FitCertificate({ cert }) {
  const box = useRef(null);
  const size = useSize(box);
  return (
    <div
      ref={box}
      className="relative mx-auto w-full max-w-[1000px] shadow-[0_0_0_1px_hsl(var(--border)),0_12px_32px_-12px_hsl(150_8%_9%/0.18)] print:max-w-none print:shadow-none"
      style={{ aspectRatio: "1000 / 707" }}
    >
      {size && (
        <div
          className="absolute left-0 top-0 origin-top-left print:!transform-none"
          style={{ transform: `scale(${size.width / 1000})` }}
        >
          <CertificateView cert={cert} />
        </div>
      )}
    </div>
  );
}

export default function CertificateDetail() {
  const { id } = useParams();
  const [downloading, setDownloading] = useState(false);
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

  const download = async () => {
    setDownloading(true);
    try {
      await downloadCertificatePdf(cert);
    } catch {
      toast.error("Couldn't create the PDF. Try Print, then Save as PDF.");
    } finally {
      setDownloading(false);
    }
  };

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
        <div className="flex items-center gap-2 print:hidden">
          <Button variant="ghost" size="sm" onClick={share}>
            <Link2 /> <span className="hidden sm:inline">Copy link</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => window.print()}>
            <Printer /> <span className="hidden sm:inline">Print</span>
          </Button>
          <Button size="sm" onClick={download} disabled={downloading}>
            {downloading ? <Loader2 className="animate-spin" /> : <Download />} Download PDF
          </Button>
        </div>
      }
    >
      <div className="rounded-xs bg-mist p-4 md:p-10 print:bg-transparent print:p-0">
        <FitCertificate cert={cert} />
      </div>
    </Page>
  );
}
