import type { Metadata, Viewport } from "next";
import "./globals.css";

const SHARE_TITLE = "Raj & Simran — Wedding Invitation";
const SHARE_DESCRIPTION =
  "With the blessings of our families, we joyfully invite you to celebrate the wedding of Raj & Simran · 1–4 January 2027 · Mumbai.";

export const metadata: Metadata = {
  title: SHARE_TITLE,
  description: SHARE_DESCRIPTION,
  openGraph: {
    title: SHARE_TITLE,
    description: SHARE_DESCRIPTION,
    type: "website",
    images: [
      {
        url: "/og-cover.jpg",
        width: 576,
        height: 1024,
        alt: "Raj & Simran",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SHARE_TITLE,
    description: SHARE_DESCRIPTION,
    images: ["/og-cover.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#18110e",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
