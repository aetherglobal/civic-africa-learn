import { ClerkProvider } from "@clerk/nextjs";
import Providers from "./providers";
import "@/index.css";

export const metadata = {
  title: "Africa Civic Commons — Governance Literacy for Every African",
  description:
    "A free, open-access, Pan-African civic-learning platform on mineral governance, public finance and democratic accountability.",
  icons: { icon: "/media/logo-square.png" },
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider signInUrl="/login" signUpUrl="/register">
      <html lang="en" suppressHydrationWarning>
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
          {/* eslint-disable-next-line @next/next/no-page-custom-font */}
          <link
            href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap"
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
