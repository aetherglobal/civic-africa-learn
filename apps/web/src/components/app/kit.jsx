import Link from "next/link";
import { cn } from "@/lib/utils";
import { pillarOf } from "@/lib/civic";
import { ChevronRight } from "@/components/icons";

export function Page({ crumbs = [], actions, children, width = "default", className, bodyClassName }) {
  const max = { narrow: "max-w-3xl", default: "", wide: "" }[width];
  return (
    <div className={cn("flex flex-1 flex-col", className)}>
      <div className="flex h-12 shrink-0 items-center gap-3 border-b px-4 md:px-6">
        <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-center gap-1.5 text-sm">
          {crumbs.map((c, i) => {
            const last = i === crumbs.length - 1;
            return (
              <span key={i} className={cn("flex items-center gap-1.5", last ? "min-w-0" : "shrink-0")}>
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
      <div className={cn("w-full flex-1 px-4 py-6 md:px-6", max, bodyClassName)}>{children}</div>
    </div>
  );
}

export function PageTitle({ title, description, meta, actions, className }) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-x-6 gap-y-3", className)}>
      <div className="min-w-0 max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        {meta && (
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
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
    <section className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-baseline gap-2 text-lg font-medium">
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

export function TextLink({ href, children, className }) {
  return (
    <Link href={href} className={cn("text-sm text-brand hover:underline", className)}>
      {children}
    </Link>
  );
}

export function Stats({ items, className }) {
  return (
    <dl
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border lg:grid-cols-4",
        className,
      )}
    >
      {items.map(([label, value]) => (
        <div key={label} className="bg-background p-4">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{value}</dd>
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

export function PillarTag({ pillar, long = false, className }) {
  const p = pillarOf(pillar);
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground", className)}>
      <span className="size-2 shrink-0 rounded-full" style={{ background: p.color }} />
      <span className="truncate">{long ? p.label : p.short}</span>
    </span>
  );
}

export function EmptyState({ title, children, action, className }) {
  return (
    <div className={cn("rounded-xl border border-dashed px-6 py-10 text-center", className)}>
      <p className="font-medium">{title}</p>
      {children && <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">{children}</p>}
      {action && <div className="mt-4 flex justify-center gap-2">{action}</div>}
    </div>
  );
}

export function Notice({ title, children, action }) {
  return (
    <div className="animate-rise mx-auto max-w-md space-y-3 py-20">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      {children && <p className="text-sm text-muted-foreground">{children}</p>}
      {action && <div className="flex flex-wrap gap-2 pt-2">{action}</div>}
    </div>
  );
}

export function Properties({ items, className }) {
  return (
    <dl className={cn("divide-y text-sm", className)}>
      {items.filter(Boolean).map(([label, value]) => (
        <div key={label} className="grid grid-cols-[112px_1fr] items-baseline gap-3 py-2.5">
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
        "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-md border bg-muted px-1 font-sans text-[11px] font-medium text-muted-foreground",
        className,
      )}
    >
      {children}
    </kbd>
  );
}

export function List({ children, className, as: Tag = "ul" }) {
  return <Tag className={cn("divide-y overflow-hidden rounded-lg border", className)}>{children}</Tag>;
}
