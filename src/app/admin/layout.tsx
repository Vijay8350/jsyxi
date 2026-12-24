import type { Metadata } from "next";

// Root of the staff area (login and panel): never index it. The root layout
// allows indexing, and Next replaces `robots` wholesale in child segments.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
