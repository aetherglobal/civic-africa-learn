import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { useUser } from "@clerk/nextjs";
import { Image } from "@/components/ui/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ChevronDown, ChevronRight, X } from "@/components/icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const LINKS = [
  { href: "#courses", label: "Courses" },
  { href: "#how", label: "How it works" },
  { href: "#pillars", label: "Pillars" },
  { href: "#impact", label: "Impact" },
];

const TEAL_BUTTON =
  "whitespace-nowrap rounded-xs bg-pine px-5 py-2.5 text-[15px] font-medium text-white transition-colors hover:bg-pine-hover sm:px-6";

export default function SiteNav() {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white text-graphite">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 md:px-8">
        <Link href="/" className="flex items-center" aria-label="Africa Civic Commons">
          <Image
            src="/media/logo-wide.png"
            alt="Africa Civic Commons"
            fittingType="fit"
            originWidth={1024}
            originHeight={495}
            className="block h-14 w-28 brightness-0 md:h-16 md:w-36"
          />
        </Link>

        <nav className="hidden items-center gap-10 text-[15px] font-medium md:flex">
          {LINKS.map((l) => (
            <Link key={l.label} href={l.href} className="transition-colors hover:text-pine">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-5">
          {isAuthenticated ? (
            <AccountMenu />
          ) : (
            <>
              <Link
                href="/login"
                className="hidden text-[15px] font-medium transition-colors hover:text-pine sm:block"
              >
                Log in
              </Link>
              <Link href="/register" className={TEAL_BUTTON}>
                Sign up
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid h-10 w-10 place-items-center rounded-lg hover:bg-surface-hover md:hidden"
          >
            {open ? (
              <X className="h-5 w-5" />
            ) : (
              <span aria-hidden className="flex w-5 flex-col gap-1.5">
                <i className="h-0.5 rounded bg-current" />
                <i className="h-0.5 rounded bg-current" />
                <i className="h-0.5 rounded bg-current" />
              </span>
            )}
          </button>
        </div>
      </div>

      {open && (
        <nav id="site-menu" className="border-t border-line-soft px-5 pb-4 md:hidden">
          {LINKS.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block border-b border-line-faint py-3.5 text-base font-medium last:border-0"
            >
              {l.label}
            </Link>
          ))}
          {!isAuthenticated && (
            <Link href="/login" className="block py-3.5 text-base font-medium text-pine sm:hidden">
              Log in
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}

const initials = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

function MenuLink({ title, description, href, ...props }) {
  const body = (
    <>
      <span className="grid gap-0.5">
        <span className="text-sm font-medium transition-colors group-focus:text-pine">{title}</span>
        <span className="text-xs text-quiet-dark transition-colors group-focus:text-quiet-strong">
          {description}
        </span>
      </span>
      <ChevronRight className="size-5 shrink-0 opacity-0 transition-opacity group-focus:opacity-100" />
    </>
  );
  return (
    <DropdownMenuItem
      asChild={!!href}
      className="group flex cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 focus:bg-surface-hover focus:text-pine-ink"
      {...props}
    >
      {href ? <Link href={href}>{body}</Link> : body}
    </DropdownMenuItem>
  );
}

function AccountMenu() {
  const { user } = useUser();
  const { user: me, logout } = useAuth();
  const name = me?.full_name || user?.fullName || "Learner";
  const email = me?.email || user?.primaryEmailAddress?.emailAddress;
  const avatar = (size) => (
    <Avatar className={size}>
      <AvatarImage src={user?.imageUrl} alt="" />
      <AvatarFallback className="bg-pine text-xs font-medium text-white">{initials(name)}</AvatarFallback>
    </Avatar>
  );
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center gap-1.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-pine"
        aria-label="Account menu"
      >
        {avatar("size-9")}
        <ChevronDown className="size-4 opacity-70" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={16}
        className="w-64 rounded-lg border border-line-soft bg-white p-1.5 text-graphite shadow-xl shadow-black/10"
      >
        <div className="flex items-center gap-2.5 px-3 py-2.5">
          {avatar("size-9")}
          <div className="grid min-w-0 gap-0.5">
            <span className="truncate text-sm font-medium">{name}</span>
            <span className="truncate text-xs text-quiet-dark">{email}</span>
          </div>
        </div>
        <DropdownMenuSeparator className="mx-0 bg-line-soft" />
        <MenuLink href="/dashboard" title="Dashboard" description="Your courses, progress and certificates" />
        <MenuLink title="Log out" description="Sign out of Africa Civic Commons" onSelect={() => logout()} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
