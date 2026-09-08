import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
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

export const metadata: Metadata = {
  title: "Itqon Ibras — Portfolio",
  description: "Portfolio pribadi Itqon Ibras.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={switzer.variable}>
      <body className="bg-base font-sans text-primary">
        <SmoothScroll />
        {children}
        <CustomCursor />
      </body>
    </html>
  );
}
