"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import { getLessonCount, useLearnerSummary, usePublishedCourses } from "@/hooks/useLearner";
import { pillarOf } from "@/lib/civic";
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
  SidebarFooter,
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
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Moon,
  Sun,
  Award,
  BookOpen,
  ChevronDown,
  Home,
  KeyRound,
  LogOut,
  PanelLeft,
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

function SetupLine() {
  const { checklist, checklistDone } = useLearnerSummary();
  const pathname = usePathname();
  if (checklistDone >= checklist.length || pathname === "/dashboard") return null;
  const next = checklist.find((c) => !c.done);
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          asChild
          tooltip={`Getting started · ${checklistDone}/${checklist.length}`}
          className="h-auto py-1.5"
        >
          <Link href={next.href}>
            <Dial done={checklistDone} total={checklist.length} label="Setup progress" />
            <span className="grid leading-tight">
              <span className="text-foreground">
                Getting started{" "}
                <span className="text-xs font-normal tabular-nums text-muted-foreground">
                  {checklistDone}/{checklist.length}
                </span>
              </span>
              <span className="truncate text-xs font-normal text-muted-foreground">Next: {next.label}</span>
            </span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label="Toggle light and dark mode"
    >
      <Sun className="hidden dark:block" />
      <Moon className="dark:hidden" />
    </Button>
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
        className="flex size-9 items-center justify-center gap-2 rounded-lg border bg-background text-sm text-muted-foreground transition-colors hover:bg-muted md:w-full md:max-w-xs md:justify-start md:px-3"
      >
        <Search className="size-4 shrink-0" />
        <span className="hidden flex-1 text-left md:inline">Search</span>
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
  const { toggleSidebar } = useSidebar();
  return (
    <div className="flex items-center gap-2 px-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
      <button
        type="button"
        onClick={toggleSidebar}
        aria-label="Expand sidebar"
        title="Expand sidebar (⌘B)"
        className="group/expand hidden size-8 place-items-center rounded-lg hover:bg-sidebar-accent group-data-[collapsible=icon]:grid"
      >
        <Logo className="group-hover/expand:hidden" />
        <PanelLeft className="hidden size-4 text-muted-foreground group-hover/expand:block" />
      </button>
      <Link href="/" className="flex min-w-0 flex-1 items-center gap-2 group-data-[collapsible=icon]:hidden">
        <Logo />
        <span className="truncate text-sm font-semibold tracking-tight">Africa Civic Commons</span>
      </Link>
      <SidebarTrigger className="size-7 text-muted-foreground group-data-[collapsible=icon]:hidden" />
    </div>
  );
}

function NavGroup({ label, children }) {
  return (
    <SidebarGroup>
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
    <SidebarProvider>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-background focus:px-3 focus:py-2 focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>
      <Sidebar collapsible="icon">
        <SidebarHeader className="h-14 justify-center border-b px-3">
          <Brand />
        </SidebarHeader>
        <SidebarContent className="gap-0">
          <NavGroup>
            <NavItems items={HOME} />
          </NavGroup>
          <NavGroup label="Learn">
            <NavItems items={LEARN} counts={{ certs: certs.length }} />
          </NavGroup>
          <NavGroup label="Contribute">
            <NavItems items={CONTRIBUTE} />
          </NavGroup>
          {isAuthenticated && <InProgress />}
          {isAdmin && (
            <NavGroup label="Steward">
              <NavItems items={STEWARD} counts={{ pending }} />
            </NavGroup>
          )}
        </SidebarContent>
        {isAuthenticated && !isLoadingAuth && (
          <SidebarFooter className="border-t p-2 empty:hidden">
            <SetupLine />
          </SidebarFooter>
        )}
        <SidebarRail />
      </Sidebar>

      <SidebarInset id="main" className="min-w-0 bg-background text-sm">
        <header className="flex h-14 shrink-0 items-center justify-end gap-3 border-b px-4 md:px-6">
          <SidebarTrigger className="mr-auto size-8 md:hidden" />
          <div className="md:flex-1">
            <SearchCommand isAdmin={isAdmin} />
          </div>
          <ThemeToggle />
          <UserMenu />
        </header>
        {isLoadingAuth ? (
          <div>
            <div className="flex h-12 items-center border-b px-4 md:px-6">
              <Skeleton className="h-4 w-32" />
            </div>
            <div className="space-y-4 px-4 py-6 md:px-6">
              <Skeleton className="h-6 w-56" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          </div>
        ) : (
          children
        )}
      </SidebarInset>
    </SidebarProvider>
  );
}
