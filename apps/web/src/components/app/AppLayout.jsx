"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import { getLessonCount, useLearnerSummary, usePublishedCourses } from "@/hooks/useLearner";
import { PILLARS, isFullAccess, pillarOf } from "@/lib/civic";
import { Dial, Kbd } from "@/components/app/kit";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Award,
  BookOpen,
  ChevronDown,
  Home,
  KeyRound,
  Landmark,
  LogOut,
  ArrowRight,
  PenSquare,
  Search,
  ShieldCheck,
  User,
  Verified,
} from "@/components/icons";

const HOME = [{ to: "/dashboard", label: "Home", icon: Home }];
const LEARN = [
  { to: "/courses", label: "Courses", icon: BookOpen },
  { to: "/certificates", label: "Certificates", icon: Award, count: "certs" },
];
const CONTRIBUTE = [{ to: "/create", label: "Create a course", icon: PenSquare }];
const MAIN = [...HOME, ...LEARN, ...CONTRIBUTE];
const STEWARD = [
  { to: "/admin/courses", label: "Manage courses", icon: Landmark },
  { to: "/steward", label: "Review queue", icon: ShieldCheck, count: "pending" },
  { to: "/admin/access", label: "Access control", icon: KeyRound },
];

export const initials = (name = "") =>
  name
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase() || "L";

function usePendingCount(enabled) {
  const { data = [] } = useQuery({
    queryKey: ["pendingCourses"],
    enabled,
    queryFn: async () =>
      (await api.entities.Course.filter({ status: "pending_review" }, { sort: "-created_date", limit: 50 }))
        .items,
  });
  return data.length;
}

function useCloseOnNavigate() {
  const { setOpenMobile, isMobile } = useSidebar();
  return () => isMobile && setOpenMobile(false);
}

function NavItems({ items, counts = {} }) {
  const pathname = usePathname();
  const close = useCloseOnNavigate();
  return (
    <SidebarMenu className="gap-1">
      {items.map((it) => {
        const active =
          it.to === "/steward"
            ? pathname === "/steward" || pathname.startsWith("/steward/")
            : pathname.startsWith(it.to);
        const count = counts[it.count];
        return (
          <SidebarMenuItem key={it.to}>
            <SidebarMenuButton asChild isActive={active} tooltip={it.label}>
              <Link href={it.to} onClick={close}>
                <it.icon />
                <span>{it.label}</span>
              </Link>
            </SidebarMenuButton>
            {!!count && (
              <SidebarMenuBadge
                className={
                  it.count === "pending"
                    ? "rounded-full bg-primary/15 text-xs font-medium text-brand"
                    : "text-xs font-normal text-muted-foreground"
                }
              >
                {count}
              </SidebarMenuBadge>
            )}
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}

function CourseItem({ enrollment, course }) {
  const pathname = usePathname();
  const close = useCloseOnNavigate();
  const { data: total = 0 } = useQuery({
    queryKey: ["lessonCount", course.id],
    queryFn: () => getLessonCount(course.id),
  });
  const done = enrollment.completed_lesson_ids?.length || 0;
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={pathname.startsWith(`/courses/${course.id}`)}
        tooltip={`${course.title} · ${done}/${total}`}
      >
        <Link href={`/courses/${course.id}/learn`} onClick={close}>
          <Dial done={done} total={total} />
          <span>{course.title}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function InProgress() {
  const { inProgress, byId } = useLearnerSummary();
  if (!inProgress.length) return null;
  return (
    <SidebarGroup className="py-1">
      <SidebarGroupLabel className="h-7 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        In progress
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu className="gap-1">
          {inProgress.slice(0, 5).map((e) => (
            <CourseItem key={e.id} enrollment={e} course={byId[e.course_id]} />
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

// Sidebar promo card: the learner's next step, so the rail always points somewhere useful.
function PromoCard() {
  const { user } = useAuth();
  const { checklist, checklistDone } = useLearnerSummary();
  const close = useCloseOnNavigate();
  const next = checklist.find((c) => !c.done);
  const card = next
    ? { title: next.label, meta: `Getting started · ${checklistDone}/${checklist.length}`, href: next.href }
    : !isFullAccess(user)
      ? { title: "Unlock quizzes and certificates", meta: "Ask a steward for full access", href: "/courses" }
      : { title: "Share what you know", meta: "Create a course", href: "/create" };
  return (
    <Link
      href={card.href}
      onClick={close}
      className="group relative flex items-center gap-3 overflow-hidden rounded-xs bg-brand p-4 text-brand-foreground"
    >
      <span
        aria-hidden
        className="absolute -left-6 -top-6 size-20 rotate-12 rounded-xs bg-[hsl(var(--mint))] opacity-90"
      />
      <span className="relative ml-12 grid min-w-0 flex-1 gap-1">
        <span className="text-[15px] font-semibold leading-snug">{card.title}</span>
        <span className="truncate text-xs text-brand-foreground/70">{card.meta}</span>
      </span>
      <ArrowRight className="relative size-5 shrink-0 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

const railItem =
  "h-11 rounded-lg px-4 text-base font-medium tracking-tight text-foreground hover:bg-secondary/60 data-[active=true]:bg-secondary data-[active=true]:font-medium";

function CategoryNav() {
  const pathname = usePathname();
  const pillar = useSearchParams().get("pillar");
  const close = useCloseOnNavigate();
  const onCourses = pathname === "/courses";
  const items = [
    { href: "/dashboard", label: "For you", active: pathname === "/dashboard" },
    { href: "/courses", label: "All courses", active: onCourses && !pillar },
    ...Object.entries(PILLARS).map(([k, p]) => ({
      href: `/courses?pillar=${k}`,
      label: p.label,
      active: onCourses && pillar === k,
    })),
  ];
  return (
    <SidebarMenu className="gap-1">
      {items.map((it) => (
        <SidebarMenuItem key={it.href}>
          <SidebarMenuButton asChild isActive={it.active} className={railItem}>
            <Link href={it.href} onClick={close}>
              <span>{it.label}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

function UserMenu() {
  const { user, logout, isAuthenticated, isLoadingAuth } = useAuth();
  if (isLoadingAuth) return <Skeleton className="size-8 rounded-full" />;
  if (!isAuthenticated) {
    return (
      <div className="flex gap-2">
        <Button asChild size="sm" variant="outline">
          <Link href="/login">Sign in</Link>
        </Button>
        <Button asChild size="sm">
          <Link href="/register">Create account</Link>
        </Button>
      </div>
    );
  }
  const full = user?.role === "admin" || user?.access_level === "full";
  const role = user?.role === "admin" ? "Steward" : full ? "Full access" : "Basic access";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center gap-1 rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        aria-label="Account menu"
      >
        <Avatar className="size-8">
          <AvatarFallback className="bg-brand text-xs font-medium text-brand-foreground">
            {initials(user?.full_name)}
          </AvatarFallback>
        </Avatar>
        <ChevronDown className="size-4 opacity-60" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-60">
        <DropdownMenuLabel className="flex items-center gap-3 font-normal">
          <Avatar className="size-9">
            <AvatarFallback className="bg-brand text-xs font-medium text-brand-foreground">
              {initials(user?.full_name)}
            </AvatarFallback>
          </Avatar>
          <span className="grid min-w-0 gap-0.5">
            <span className="flex items-center gap-2">
              <span className="truncate text-sm font-medium">{user?.full_name || "Learner"}</span>
              <Badge variant="brand">{role}</Badge>
            </span>
            <span className="truncate text-xs text-muted-foreground">{user?.email}</span>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/onboarding">
            <User /> Edit profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/verify">
            <Verified /> Verify a certificate
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => logout()}>
          <LogOut /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SearchCommand({ isAdmin }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { data: courses = [] } = usePublishedCourses();
  useEffect(() => {
    const onKey = (e) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const go = (href) => {
    setOpen(false);
    router.push(href);
  };
  const pages = [...MAIN, ...(isAdmin ? STEWARD : [])];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search courses and pages"
        className="flex size-10 items-center justify-center gap-3 rounded-xs border bg-muted text-[15px] text-muted-foreground transition-colors hover:border-input hover:bg-background md:h-11 md:w-full md:max-w-2xl md:justify-start md:px-4"
      >
        <Search className="size-5 shrink-0" />
        <span className="hidden flex-1 truncate text-left md:inline">Search courses, topics and more</span>
        <Kbd className="hidden md:inline-flex">⌘K</Kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search courses and pages…" />
        <CommandList className="max-h-[min(60vh,420px)]">
          <CommandEmpty>No matches. Try a topic like “royalties” or “RTI”.</CommandEmpty>
          <CommandGroup heading="Courses">
            {courses.map((c) => (
              <CommandItem
                key={c.id}
                value={`${c.title} ${pillarOf(c.pillar).label}`}
                onSelect={() => go(`/courses/${c.id}`)}
              >
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ background: pillarOf(c.pillar).color }}
                />
                <span className="truncate">{c.title}</span>
                <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                  {pillarOf(c.pillar).short}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Go to">
            {pages.map((p) => (
              <CommandItem key={p.to} value={p.label} onSelect={() => go(p.to)}>
                <p.icon className="text-muted-foreground" /> {p.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}

function Logo({ className }) {
  return (
    <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full bg-brand", className)}>
      <Image
        src="/media/logo-square.png"
        alt=""
        fittingType="fit"
        originWidth={1080}
        originHeight={1080}
        className="size-[18px] rounded-full"
      />
    </span>
  );
}

function Brand() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2">
      <Logo className="size-8" />
      <span className="hidden text-base font-semibold tracking-tight lg:inline">Africa Civic Commons</span>
    </Link>
  );
}

function HeaderLink({ href, icon: Icon, children }) {
  const active = usePathname().startsWith(href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "hidden h-10 items-center gap-2 rounded-xs px-3 text-[15px] font-medium transition-colors hover:bg-muted md:flex",
        active && "text-brand",
      )}
    >
      <Icon className="size-5" />
      {children}
    </Link>
  );
}

function NavGroup({ label, children, className }) {
  return (
    <SidebarGroup className={className}>
      {label && (
        <SidebarGroupLabel className="h-7 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </SidebarGroupLabel>
      )}
      <SidebarGroupContent>{children}</SidebarGroupContent>
    </SidebarGroup>
  );
}

export default function AppLayout({ children }) {
  const { user, isLoadingAuth, isAuthenticated } = useAuth();
  const isAdmin = user?.role === "admin";
  const pending = usePendingCount(isAdmin);
  const { certs } = useLearnerSummary();

  return (
    <SidebarProvider className="flex-col" style={{ "--sidebar-width": "17rem" }}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xs focus:bg-background focus:px-3 focus:py-2 focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b bg-background px-4 md:gap-4 md:px-6">
        <SidebarTrigger className="size-8 text-muted-foreground" />
        <Brand />
        <div className="flex flex-1 justify-end md:justify-start md:px-4">
          <SearchCommand isAdmin={isAdmin} />
        </div>
        <nav aria-label="Primary" className="flex items-center gap-1">
          <HeaderLink href="/certificates" icon={Award}>
            Certificates
          </HeaderLink>
          <HeaderLink href="/create" icon={PenSquare}>
            Create
          </HeaderLink>
        </nav>
        {isAuthenticated && (
          <span className="hidden truncate text-[15px] text-muted-foreground xl:inline">
            {user?.full_name}
          </span>
        )}
        <UserMenu />
      </header>

      <div className="flex flex-1">
        <Sidebar collapsible="offcanvas" className="top-16 h-[calc(100svh-4rem)] border-r-0">
          {isAuthenticated && !isLoadingAuth && (
            <SidebarHeader className="px-4 pb-2 pt-5">
              <PromoCard />
            </SidebarHeader>
          )}
          <SidebarContent className="gap-0 px-2 pb-6">
            <SidebarGroup>
              <SidebarGroupContent>
                <Suspense>
                  <CategoryNav />
                </Suspense>
              </SidebarGroupContent>
            </SidebarGroup>
            <NavGroup label="You" className="md:hidden">
              <NavItems items={[...LEARN.slice(1), ...CONTRIBUTE]} counts={{ certs: certs.length }} />
            </NavGroup>
            {isAuthenticated && <InProgress />}
            {isAdmin && (
              <NavGroup label="Steward">
                <NavItems items={STEWARD} counts={{ pending }} />
              </NavGroup>
            )}
          </SidebarContent>
        </Sidebar>

        <SidebarInset id="main" className="min-h-0 min-w-0 bg-background text-sm">
          {isLoadingAuth ? (
            <div className="space-y-4 px-4 py-6 md:px-6">
              <Skeleton className="h-6 w-56" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          ) : (
            children
          )}
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
