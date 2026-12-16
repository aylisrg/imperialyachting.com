import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Syne, Inter, Playfair_Display } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SITE_CONFIG } from "@/lib/constants";
import { SiteShell } from "@/components/layout/SiteShell";
import { fetchMinHourlyRate, fromHourly } from "@/lib/seo/fleet-price";
import "./globals.css";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  display: "swap",
  weight: ["600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "optional",
  weight: ["400"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#060E1A",
};

function buildVerification(): Metadata["verification"] {
  const verification: NonNullable<Metadata["verification"]> = {};

  if (process.env.GOOGLE_SITE_VERIFICATION) {
    verification.google = process.env.GOOGLE_SITE_VERIFICATION;
  }

  if (process.env.BING_SITE_VERIFICATION) {
    verification.other = { "msvalidate.01": process.env.BING_SITE_VERIFICATION };
  }

  return Object.keys(verification).length > 0 ? verification : undefined;
}

// Pages without a revalidate of their own would otherwise keep the build-time price.
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const price = fromHourly(await fetchMinHourlyRate());

  return {
    metadataBase: new URL(SITE_CONFIG.url),
    title: {
      default: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
      template: `%s | ${SITE_CONFIG.name}`,
    },
    description:
      `Charter luxury yachts in Dubai${price}. Imperial Yachting owns & operates a premium fleet at Dubai Harbour — all-inclusive crew, fuel & amenities. Book today.`,
    keywords: [
      "yacht charter Dubai",
      "luxury yacht rental Dubai",
      "yacht rental Dubai price",
      "Dubai yacht hire",
      "private yacht Dubai",
      "yacht management Dubai",
      "Dubai Harbour yacht",
      "crewed yacht charter UAE",
      "Monte Carlo yacht Dubai",
      "Van Dutch Dubai",
      "Evo Yachts Dubai",
      "corporate yacht event Dubai",
      "birthday party yacht Dubai",
      "day cruise Dubai",
      "boat rental Dubai",
      "yacht cruise Dubai Marina",
      "Dubai yacht tour",
      "luxury boat charter UAE",
    ],
    authors: [{ name: SITE_CONFIG.name }],
    creator: SITE_CONFIG.name,
    publisher: SITE_CONFIG.name,
    formatDetection: {
      telephone: true,
      email: true,
    },
    alternates: {
      canonical: SITE_CONFIG.url,
      languages: {
        en: SITE_CONFIG.url,
        "x-default": SITE_CONFIG.url,
      },
    },
    other: {
      "geo.region": "AE-DU",
      "geo.placename": "Dubai",
      "geo.position": "25.0805;55.1403",
      ICBM: "25.0805, 55.1403",
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: SITE_CONFIG.url,
      siteName: SITE_CONFIG.name,
      title: `${SITE_CONFIG.name} — Luxury Yacht Charter in Dubai`,
      description:
        `Charter luxury yachts in Dubai${price}. We own & operate a premium fleet at Dubai Harbour — all-inclusive crew, fuel & amenities.`,
      images: [
        {
          url: "/og-image.jpg",
          width: 1200,
          height: 630,
          alt: "Imperial Yachting — Luxury Yacht Charter in Dubai",
          type: "image/jpeg",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${SITE_CONFIG.name} — Luxury Yacht Charter in Dubai`,
      description:
        `Charter luxury yachts in Dubai${price}. Premium fleet at Dubai Harbour — all-inclusive crew, fuel & amenities.`,
      images: [
        {
          url: "/og-image.jpg",
          width: 1200,
          height: 630,
          alt: "Imperial Yachting — Luxury Yacht Charter in Dubai",
        },
      ],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    category: "travel",
    verification: buildVerification(),
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://www.googletagmanager.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://www.google-analytics.com" />
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
          crossOrigin="anonymous"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {process.env.NEXT_PUBLIC_SUPABASE_URL && (
          <link rel="preconnect" href={process.env.NEXT_PUBLIC_SUPABASE_URL} crossOrigin="anonymous" />
        )}
        <link rel="dns-prefetch" href="https://wa.me" />
        <link rel="preload" as="image" href="/media/hero/hero-poster.jpg" type="image/jpeg" />
      </head>
      <body
        className={`${syne.variable} ${inter.variable} ${playfair.variable} antialiased`}
      >
        <SiteShell>{children}</SiteShell>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${SITE_CONFIG.googleAnalyticsId}`}
          strategy="afterInteractive"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${SITE_CONFIG.googleAnalyticsId}');`}
        </Script>
        <SpeedInsights />
        <Script id="yandex-metrika" strategy="afterInteractive">
          {`(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");ym(114603316,"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true});`}
        </Script>
        <noscript>
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://mc.yandex.ru/watch/114603316"
              style={{ position: "absolute", left: "-9999px" }}
              alt=""
            />
          </div>
        </noscript>
      </body>
    </html>
  );
}
