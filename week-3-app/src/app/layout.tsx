import { cookies } from "next/headers";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Providers } from "@/components/Providers";
import { PageShell } from "@/components/PageShell";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Dance Tonight", template: "%s · Dance Tonight" },
  description: "Find Afro-Latin dance nights that are really happening, and that suit your style, level and city.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = (await cookies()).get("dt-language")?.value === "es" ? "es" : "en";
  return (
    // suppressHydrationWarning: browser extensions (e.g. ColorZilla) add attributes to <html>/<body>
    // before React loads; this stops that harmless change showing as an error. Only affects these two tags.
    <html lang={locale === "es" ? "es" : "en-GB"} className={inter.variable} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <InitColorSchemeScript attribute="class" />
        <Providers locale={locale}>
          <PageShell>{children}</PageShell>
        </Providers>
      </body>
    </html>
  );
}
