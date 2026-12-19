import { cookies } from "next/headers";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Providers } from "@/components/Providers";
import { PageShell } from "@/components/PageShell";
import { jsonLd, organizationSchema, websiteSchema } from "@/lib/seo/structuredData";
import { SITE_DESCRIPTION, SITE_NAME, siteUrl } from "@/lib/site";
import { Analytics } from "@/components/Analytics";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

// Week 9 (SEO and AEO): every page gets a canonical address, share previews and, when the
// owner adds the code in Vercel, the Google Search Console check (ADR 0008).
const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  applicationName: SITE_NAME,
  title: { default: SITE_NAME, template: "%s · Dance Tonight" },
  description: "Find Afro-Latin dance nights that are really happening, and that suit your style, level and city.",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_GB",
    title: "Dance Tonight · Find dance nights near you",
    description: SITE_DESCRIPTION,
    images: [{ url: "/flyers/social.webp", alt: "Dancers at an Afro-Latin social" }],
  },
  twitter: { card: "summary_large_image" },
  ...(googleVerification ? { verification: { google: googleVerification } } : {}),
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
        {/* Week 9: who we are, for Google and AI bots (schema.org, ADR 0010). */}
        <script type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd([websiteSchema(siteUrl()), organizationSchema(siteUrl())]) }} />
        <Providers locale={locale}>
          <PageShell>{children}</PageShell>
          <Analytics />
        </Providers>
      </body>
    </html>
  );
}
