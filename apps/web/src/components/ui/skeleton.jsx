import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }) {
  return <div className={cn("animate-pulse rounded-xs bg-foreground/[0.05]", className)} {...props} />;
}

export { Skeleton };
