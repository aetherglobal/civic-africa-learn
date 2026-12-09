import Link from "next/link";
import { cn } from "@/lib/utils";
import { pillarOf } from "@/lib/civic";
import { ChevronRight, Search, X } from "@/components/icons";
import { Input } from "@/components/ui/input";

export function Page({ crumbs = [], actions, children, width = "default", className, bodyClassName }) {
  // narrow: reading, forms, threads. default/wide: tables, grids and the lesson player use the full column.
  const max = width === "narrow" ? "max-w-3xl" : "";
  return (
    <div className={cn("flex flex-1 flex-col", className)}>
      <div className="flex h-12 shrink-0 items-center gap-3 border-b px-4 md:px-6">
        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden text-sm"
        >
          {crumbs.map((c, i) => {
            const last = i === crumbs.length - 1;
            return (
              <span key={i} className={cn("flex items-center gap-1.5", i === 0 ? "shrink-0" : "min-w-0")}>
                {i > 0 && <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />}
                {c.href && !last ? (
                  <Link
                    href={c.href}
                    className="truncate text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {c.label}
                  </Link>
                ) : (
                  <span
                    aria-current={last ? "page" : undefined}
                    className="truncate font-medium text-foreground"
                  >
                    {c.label}
                  </span>
                )}
              </span>
            );
          })}
        </nav>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      <div className={cn("w-full flex-1 px-4 py-6 md:px-6 md:py-8", max, bodyClassName)}>{children}</div>
    </div>
  );
}

export function PageTitle({ title, description, meta, actions, className }) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-x-6 gap-y-3", className)}>
      <div className="min-w-0 max-w-2xl">
        <h1 className="type-title">{title}</h1>
        {description && <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</p>}
        {meta && (
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            {meta}
          </div>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Section({ title, count, action, children, className }) {
  return (
    <section className={cn("space-y-4", className)}>
      <div className="flex min-h-8 items-center justify-between gap-3">
        <h2 className="type-heading flex items-baseline gap-2">
          {title}
          {count != null && (
            <span className="text-sm font-normal tabular-nums text-muted-foreground">{count}</span>
          )}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Stats({ items, className }) {
  return (
    <dl
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-xs border bg-border lg:grid-cols-4",
        className,
      )}
    >
      {items.map(([label, value]) => (
        <div key={label} className="bg-background p-4">
          <dt className="truncate text-sm text-muted-foreground">{label}</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Dial({ done = 0, total = 0, size = 14, className, label }) {
  const pct = total ? Math.min(done, total) / total : 0;
  const complete = total > 0 && done >= total;
  const r = size / 2;
  const inner = r - 3;
  const a = pct * 2 * Math.PI;
  const x = r + inner * Math.sin(a);
  const y = r - inner * Math.cos(a);
  const wedge =
    pct >= 1
      ? null
      : `M ${r} ${r} L ${r} ${r - inner} A ${inner} ${inner} 0 ${pct > 0.5 ? 1 : 0} 1 ${x} ${y} Z`;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={label || (total ? `${Math.min(done, total)} of ${total} done` : "Not started")}
      className={cn("shrink-0", className)}
    >
      {complete ? (
        <>
          <circle cx={r} cy={r} r={r} className="fill-brand" />
          <path
            d={`M ${size * 0.3} ${size * 0.52} L ${size * 0.44} ${size * 0.66} L ${size * 0.71} ${size * 0.37}`}
            fill="none"
            className="stroke-brand-foreground"
            strokeWidth={size / 9}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <>
          <circle
            cx={r}
            cy={r}
            r={r - 0.75}
            fill="none"
            strokeWidth={1.5}
            className={pct > 0 ? "stroke-brand" : "stroke-subtle"}
          />
          {pct > 0 && <path d={wedge} className="fill-brand" />}
        </>
      )}
    </svg>
  );
}

export function Meter({ done = 0, total = 0, className, label = "Progress" }) {
  const pct = total ? Math.round((Math.min(done, total) / total) * 100) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total || 0}
      aria-valuenow={Math.min(done, total || 0)}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-secondary", className)}
    >
      <div
        className="h-full rounded-full bg-brand transition-[width] duration-500"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function PillarTag({ pillar, long = false, badge = false, className }) {
  const p = pillarOf(pillar);
  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground",
        badge && "h-6 rounded-xs px-2 text-xs font-medium text-foreground",
        className,
      )}
      style={badge ? { background: `color-mix(in oklab, ${p.color} 16%, transparent)` } : undefined}
    >
      {!badge && <span className="size-2 shrink-0 rounded-full" style={{ background: p.color }} />}
      <span className="truncate">{long ? p.label : p.short}</span>
    </span>
  );
}

export function EmptyState({ title, children, action, className }) {
  return (
    <div className={cn("rounded-xs border border-dashed px-6 py-12 text-center", className)}>
      <p className="type-subhead">{title}</p>
      {children && (
        <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">{children}</p>
      )}
      {action && <div className="mt-4 flex justify-center gap-2">{action}</div>}
    </div>
  );
}

export function Notice({ title, children, action }) {
  return (
    <div className="animate-rise max-w-md space-y-2 py-12 md:py-16">
      <h1 className="type-title">{title}</h1>
      {children && <p className="text-sm leading-relaxed text-muted-foreground">{children}</p>}
      {action && <div className="flex flex-wrap gap-2 pt-4">{action}</div>}
    </div>
  );
}

export function Properties({ items, className }) {
  return (
    <dl className={cn("divide-y text-sm", className)}>
      {items.filter(Boolean).map(([label, value]) => (
        <div key={label} className="grid grid-cols-[7rem_1fr] items-baseline gap-3 py-2.5">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="min-w-0 break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Kbd({ children, className }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-xs border bg-muted px-1 font-sans text-2xs font-medium text-muted-foreground",
        className,
      )}
    >
      {children}
    </kbd>
  );
}

export function List({ children, className, as: Tag = "ul" }) {
  return <Tag className={cn("divide-y overflow-hidden rounded-xs border", className)}>{children}</Tag>;
}

/** Row above a list: filters on the left, search or actions on the right. Stacks on phones. */
export function Toolbar({ children, className }) {
  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", className)}>
      {children}
    </div>
  );
}

/** Filter pill used by every list filter; pass role="radio"/"tab" and the matching aria state. */
export function FilterChip({ on, count, color, children, className, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-2 rounded-xs border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        color
          ? on
            ? "border-[--chip] bg-[--chip] text-white"
            : "border-transparent text-[--chip] [background:color-mix(in_srgb,var(--chip)_12%,transparent)] hover:[background:color-mix(in_srgb,var(--chip)_20%,transparent)]"
          : on
            ? "border-primary bg-primary/15 text-brand"
            : "bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
        className,
      )}
      style={color ? { "--chip": color } : undefined}
      {...props}
    >
      {children}
      {count != null && <span className="text-xs tabular-nums opacity-70">{count}</span>}
    </button>
  );
}

/** Search box for toolbars; h-8 to sit level with FilterChip and sm buttons. */
export function SearchField({ value, onChange, placeholder, label, className }) {
  return (
    <div className={cn("relative w-full sm:w-64", className)}>
      <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label || placeholder}
        className="h-8 pl-8 pr-8 text-sm md:text-sm [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-1.5 top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded-xs text-muted-foreground hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
