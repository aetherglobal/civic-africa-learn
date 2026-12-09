// Server-only reads of public data for metadata, the sitemap and robots. Never throws: SEO extras
// must not break a page or the build when the API is unreachable.
const API_URL = process.env.API_URL || "http://localhost:8000";
export const SITE_URL = process.env.SITE_URL || "http://localhost:3000";

async function get(path) {
  try {
    const res = await fetch(`${API_URL}/api${path}`, { next: { revalidate: 3600 } });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export const getPublicCourse = (id) => get(`/entities/Course/${encodeURIComponent(id)}`);

export async function getPublishedCourses() {
  const q = encodeURIComponent(JSON.stringify({ status: "published" }));
  return (await get(`/entities/Course?q=${q}&limit=500`))?.items ?? [];
}
