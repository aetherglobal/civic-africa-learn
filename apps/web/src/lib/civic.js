export const PILLARS = {
  critical_minerals: {
    color: "hsl(var(--pillar-minerals))",
    label: "Critical Minerals Governance",
    short: "Minerals",
    description:
      "Understand what critical minerals are, legal entitlements under Ghana's Minerals & Mining Act, and how to track your district's share of revenue.",
  },
  public_finance: {
    color: "hsl(var(--pillar-finance))",
    label: "Public Financial Management",
    short: "Public Finance",
    description:
      "Learn how royalties, surface rentals, and mineral income translate into District Assemblies Common Fund and Mineral Development Fund allocations.",
  },
  subnational_governance: {
    color: "hsl(var(--pillar-subnational))",
    label: "Subnational Governance",
    short: "Subnational",
    description:
      "Explore the structures of Unit Committees, Zonal Councils, and District Assemblies — and their role in citizen accountability.",
  },
  climate_environment: {
    color: "hsl(var(--pillar-climate))",
    label: "Climate & Environment",
    short: "Climate",
    description:
      "Understand Environmental and Social Impact Assessments, Community Development Agreements, and resettlement planning rights.",
  },
  access_to_information: {
    color: "hsl(var(--pillar-information))",
    label: "Access to Information",
    short: "Information",
    description:
      "Learn how to use the Right to Information Act (Act 989) to request official documents and hold duty-bearers accountable.",
  },
};

export const LANGUAGES = ["English", "Twi", "Ewe", "Dagbani", "Yoruba", "Igbo", "Hausa"];

export const COUNTRIES = [
  "Ghana",
  "Nigeria",
  "Kenya",
  "South Africa",
  "Senegal",
  "Côte d'Ivoire",
  "Tanzania",
  "Uganda",
  "Rwanda",
  "Ethiopia",
  "Egypt",
  "Morocco",
  "Other",
];

export function isFullAccess(user) {
  return user?.role === "admin" || user?.access_level === "full";
}

export const IMAGES = {
  hero: "/media/hero.png",
  community: "/media/community.png",
  mine: "/media/mine.png",
  documents: "/media/documents.png",
  river: "/media/river.png",
};

// Unsplash photos, credits in public/media/courses/CREDITS.txt.
const photos = (name, n) => Array.from({ length: n }, (_, i) => `/media/courses/${name}-${i + 1}.jpg`);
const COURSE_IMAGES = {
  critical_minerals: photos("minerals", 2),
  public_finance: photos("finance", 3),
  subnational_governance: photos("subnational", 4),
  climate_environment: photos("climate", 4),
  access_to_information: photos("information", 2),
};

export const PILLAR_IMAGES = Object.fromEntries(
  Object.entries(COURSE_IMAGES).map(([k, list]) => [k, list[0]]),
);

export function pillarOf(key) {
  return PILLARS[key] || PILLARS.subnational_governance;
}

// Courses without a cover get a stable pick from their pillar's photos, so a grid doesn't repeat one image.
export function courseImage(course) {
  if (course.cover_image) return course.cover_image;
  const list = COURSE_IMAGES[course.pillar] || COURSE_IMAGES.subnational_governance;
  const hash = [...(course.id || course.title || "")].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0);
  return list[hash % list.length];
}

export function toEmbedUrl(url) {
  if (!url) return null;
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/);
  if (yt) return { type: "iframe", src: `https://www.youtube.com/embed/${yt[1]}` };
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return { type: "iframe", src: `https://player.vimeo.com/video/${vm[1]}` };
  return { type: "file", src: url };
}
