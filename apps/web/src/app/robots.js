import { SITE_URL } from "@/lib/server-api";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/dashboard",
        "/admin",
        "/steward",
        "/create",
        "/onboarding",
        "/certificates",
        "/sso-callback",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
