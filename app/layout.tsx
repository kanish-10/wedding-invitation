import type { Metadata, Viewport } from "next";
import "./globals.css";

const SHARE_TITLE = "Ruchi & Ritwik — Wedding Invitation";
const SHARE_DESCRIPTION =
  "With the blessings of our families, we joyfully invite you to celebrate the wedding of Ruchi & Ritwik · 23–27 January 2027 · Mumbai & Kolkata.";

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
        width: 675,
        height: 1200,
        alt: "Ruchi & Ritwik",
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
