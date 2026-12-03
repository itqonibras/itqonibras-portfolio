import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { IntroLoader } from "@/components/layout/IntroLoader";
import { CustomCursor } from "@/components/ui/custom-cursor";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import "./globals.css";

const switzer = localFont({
  src: [
    {
      path: "../fonts/Switzer-Variable.woff2",
      weight: "100 900",
      style: "normal",
    },
    {
      path: "../fonts/Switzer-VariableItalic.woff2",
      weight: "100 900",
      style: "italic",
    },
  ],
  variable: "--font-switzer",
  display: "swap",
});

const vercelSiteUrl =
  process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
  process.env.VERCEL_URL?.trim();
const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (vercelSiteUrl ? `https://${vercelSiteUrl}` : "");
const siteUrl = configuredSiteUrl || "http://localhost:3000";
const hasConfiguredSiteUrl = Boolean(configuredSiteUrl);

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Nibras Itqon Ihsani - Software Engineer",
    template: "%s - Nibras Itqon Ihsani",
  },
  description:
    "Software engineer and fullstack developer building thoughtful digital products with a focus on clarity, craft, and experience.",
  creator: "Nibras Itqon Ihsani",
  authors: [{ name: "Nibras Itqon Ihsani" }],
  alternates: hasConfiguredSiteUrl ? { canonical: "/" } : undefined,
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    title: "Nibras Itqon Ihsani - Software Engineer",
    description:
      "Software engineer and fullstack developer building thoughtful digital products with a focus on clarity, craft, and experience.",
    siteName: "Nibras Itqon Ihsani",
    url: hasConfiguredSiteUrl ? "/" : undefined,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Nibras Itqon Ihsani - Software Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nibras Itqon Ihsani - Software Engineer",
    description:
      "Software engineer and fullstack developer building thoughtful digital products with a focus on clarity, craft, and experience.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={switzer.variable}>
      <body className="bg-base font-sans text-primary">
        <IntroLoader />
        <SmoothScroll />
        {children}
        <CustomCursor />
      </body>
    </html>
  );
}
