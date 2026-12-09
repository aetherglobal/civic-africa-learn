import { ClerkProvider } from "@clerk/nextjs";
import Providers from "./providers";
import "@/index.css";
import { SITE_URL } from "@/lib/server-api";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Africa Civic Commons — Governance Literacy for Every African",
  description:
    "A free, open-access, Pan-African civic-learning platform on mineral governance, public finance and democratic accountability.",
  icons: { icon: "/media/logo-square.png" },
  openGraph: { siteName: "Africa Civic Commons", images: ["/media/logo-wide.png"] },
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider signInUrl="/login" signUpUrl="/register">
      <html lang="en" suppressHydrationWarning>
        <head>
          <link rel="preconnect" href="https://api.fontshare.com" />
          <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="" />
          <link
            href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600,700&display=swap"
            rel="stylesheet"
          />
          <link
            href="https://api.fontshare.com/v2/css?f[]=clash-grotesk@400,500,600&display=swap"
            rel="stylesheet"
          />
        </head>
        <body>
          <Providers>{children}</Providers>
        </body>
      </html>
    </ClerkProvider>
  );
}
