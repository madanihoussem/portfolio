import type { Metadata } from "next";
import "./globals.css";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.titre,
  description: site.description,
  authors: [{ name: site.nom, url: site.url }],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" data-version={process.env.SITE_VERSION}>
      <body>{children}</body>
    </html>
  );
}
