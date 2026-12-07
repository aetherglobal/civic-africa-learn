import { clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: ["2xs", "13", "15"] }] } },
});

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const toDate = (d) =>
  new Date(typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T00:00` : (d ?? Date.now()));

export const formatDate = (d, opts) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", ...opts }).format(
    toDate(d),
  );

export function timeAgo(d) {
  const secs = (toDate(d) - Date.now()) / 1000;
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  const [unit, size] = units.find(([, s]) => Math.abs(secs) >= s) || ["second", 1];
  return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(Math.round(secs / size), unit);
}
