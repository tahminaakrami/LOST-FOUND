import type { Metadata, Viewport } from "next";
import "./globals.css";

const title = "FINDIT — Lost & Found in Herat";
const description =
  "FINDIT is a free, mobile-first lost and found board for Herat. Report lost or found items in under a minute and reconnect with what matters.";

export const metadata: Metadata = {
  title,
  description,
  applicationName: "FINDIT",
  keywords: ["lost and found", "Herat", "Afghanistan", "FINDIT", "lost items", "found items"],
  openGraph: {
    title,
    description,
    siteName: "FINDIT",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#0F172A",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
