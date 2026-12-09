"use client";
import { formatDate } from "@/lib/utils";
import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMyCertificates } from "@/hooks/useLearner";
import { EmptyState, Page, PageTitle } from "@/components/app/kit";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ChevronRight } from "@/components/icons";

export default function Certificates() {
  const { data: certs = [], isLoading } = useMyCertificates();
  const router = useRouter();
  return (
    <Page
      crumbs={[{ label: "Certificates" }]}
      actions={
        <Button asChild variant="ghost" size="sm">
          <Link href="/verify">Verify a code</Link>
        </Button>
      }
    >
      <div className="space-y-8">
        <PageTitle
          title="Certificates"
          description="Every course you pass earns a certificate with a unique code that anyone can verify."
        />
        {isLoading ? (
          <div className="divide-y overflow-hidden rounded-xs border">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-12 w-full rounded-none" />
            ))}
          </div>
        ) : certs.length === 0 ? (
          <EmptyState
            title="No certificates yet"
            action={
              <Button asChild size="sm">
                <Link href="/courses">Find a course</Link>
              </Button>
            }
          >
            Finish a course and pass its final quiz to earn your first one.
          </EmptyState>
        ) : (
          <div className="overflow-hidden rounded-xs border">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Course</TableHead>
                  <TableHead className="hidden sm:table-cell">Issued</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                  <TableHead className="hidden md:table-cell">Verification code</TableHead>
                  <TableHead className="w-8">
                    <span className="sr-only">Open</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {certs.map((c) => (
                  <TableRow
                    key={c.id}
                    className="group cursor-pointer"
                    onClick={() => router.push(`/certificates/${c.id}`)}
                  >
                    <TableCell className="w-full max-w-0">
                      <Link
                        href={`/certificates/${c.id}`}
                        className="block truncate font-medium focus-visible:underline focus-visible:outline-none"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {c.course_title}
                      </Link>
                    </TableCell>
                    <TableCell className="hidden whitespace-nowrap text-sm text-muted-foreground sm:table-cell">
                      {formatDate(c.issued_on, { month: "short" })}
                    </TableCell>
                    <TableCell className="text-right text-sm tabular-nums">{c.score}%</TableCell>
                    <TableCell className="hidden whitespace-nowrap font-mono text-xs text-muted-foreground md:table-cell">
                      {c.verification_code}
                    </TableCell>
                    <TableCell>
                      <ChevronRight className="size-4 text-muted-foreground group-hover:text-foreground" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </Page>
  );
}
