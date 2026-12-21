import type { Metadata, Viewport } from "next";
import "./globals.css";

const title = "FINDIT — Lost & Found for Campuses & Venues";
const description =
  "FINDIT is the dedicated lost and found board for universities, schools, hospitals, offices and conferences. Staff log found items in seconds; owners check their venue's live board.";
const keywords = [
  "lost and found",
  "Herat University",
  "Herat Regional Hospital",
  "campus lost and found",
  "venue lost and found",
  "Herat",
  "Afghanistan",
  "FINDIT",
];

export const metadata: Metadata = {
  title,
  description,
  applicationName: "FINDIT",
  keywords,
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
