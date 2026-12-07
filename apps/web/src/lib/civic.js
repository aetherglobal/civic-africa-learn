export const PILLARS = {
  critical_minerals: {
    color: "#B0532B",
    label: "Critical Minerals Governance",
    short: "Critical Minerals",
    tint: "bg-[#E2F4D8]",
    description:
      "Understand what critical minerals are, legal entitlements under Ghana's Minerals & Mining Act, and how to track your district's share of revenue.",
  },
  public_finance: {
    color: "#A0740F",
    label: "Public Financial Management",
    short: "Public Finance",
    tint: "bg-[#FAF6F1]",
    description:
      "Learn how royalties, surface rentals, and mineral income translate into District Assemblies Common Fund and Mineral Development Fund allocations.",
  },
  subnational_governance: {
    color: "#3D5AA8",
    label: "Subnational Governance",
    short: "Subnational",
    tint: "bg-[#E6EDF6]",
    description:
      "Explore the structures of Unit Committees, Zonal Councils, and District Assemblies — and their role in citizen accountability.",
  },
  climate_environment: {
    color: "#4E8A3C",
    label: "Climate & Environment",
    short: "Climate",
    tint: "bg-[#DCEBE6]",
    description:
      "Understand Environmental and Social Impact Assessments, Community Development Agreements, and resettlement planning rights.",
  },
  access_to_information: {
    color: "#7A4F9A",
    label: "Access to Information",
    short: "Information",
    tint: "bg-[#F3E8F7]",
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

export const PILLAR_IMAGES = {
  critical_minerals: "/media/critical-minerals.jpeg",
  public_finance: IMAGES.documents,
  subnational_governance: IMAGES.community,
  climate_environment: IMAGES.river,
  access_to_information: IMAGES.documents,
};

export function pillarOf(key) {
  return PILLARS[key] || PILLARS.subnational_governance;
}

export function courseImage(course) {
  return course.cover_image || PILLAR_IMAGES[course.pillar] || IMAGES.community;
}

export function toEmbedUrl(url) {
  if (!url) return null;
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/);
  if (yt) return { type: "iframe", src: `https://www.youtube.com/embed/${yt[1]}` };
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return { type: "iframe", src: `https://player.vimeo.com/video/${vm[1]}` };
  return { type: "file", src: url };
}
