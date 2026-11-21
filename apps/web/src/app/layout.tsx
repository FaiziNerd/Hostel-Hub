import type { Metadata, Viewport } from "next";
import { Fraunces, JetBrains_Mono, Manrope } from "next/font/google";
import "./globals.css";
import { SentryInit } from "@/components/sentry-init";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Toaster } from "@/components/ui/sonner";
import { PwaRegister } from "@/components/pwa-register";
import { cn } from "@/lib/utils";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-sign",
  display: "swap",
});

const body = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Hostel Hub - Find student hostels in Pakistan",
  description:
    "Map-based hostel discovery for students across Islamabad, Rawalpindi, Lahore, and Karachi.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Hostel Hub",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f0f6f2",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={cn(display.variable, body.variable, mono.variable)}>
      <body className="font-[family-name:var(--font-body)] antialiased" suppressHydrationWarning>
        <a href="#main-content" className="hh-skip">
          Skip to content
        </a>
        <SentryInit />
        <PwaRegister />
        <SiteHeader />
        {/* At least one screen tall, so the footer always starts below the fold
            and only shows once you scroll, even on short pages. */}
        <main id="main-content" className="min-h-svh min-w-0" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
