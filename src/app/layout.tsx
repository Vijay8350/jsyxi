import type { Metadata } from "next";
import { SITE_URL, SOCIAL_IMAGE } from "@/lib/seo";
import "./globals.css";

const SITE_TITLE = "jsyxi — Website widgets & Shopify development agency";
const SITE_DESCRIPTION =
  "Free no-code website widgets — reviews, forms, popups, WhatsApp chat and more — plus Shopify, ecommerce and custom software development.";

const metadataBase = new URL(SITE_URL);

export const metadata: Metadata = {
  metadataBase,
  title: {
    default: SITE_TITLE,
    template: "%s · jsyxi",
  },
  description: SITE_DESCRIPTION,
  applicationName: "jsyxi",
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  // Segments that must stay out of search (auth, /app, /admin) export their own
  // `robots`; Next replaces this whole object for them rather than merging it.
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "jsyxi",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ ...SOCIAL_IMAGE }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [SOCIAL_IMAGE.url],
  },
  creator: "jsyxi",
  publisher: "jsyxi",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
