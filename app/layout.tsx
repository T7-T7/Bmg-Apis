import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = "https://nox.bmg-inc.web.id";
const siteTitle = "NEXUS OF XPERIENCE (Nox)";
const siteDescription =
  "Nox — منصة واجهات API للمطورين من Bmg, Inc. لاستكشاف خدمات الذكاء الاصطناعي، اختبارها، وإدارة مفاتيح الوصول والتكاملات.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteTitle, template: "%s | Nox" },
  description: siteDescription,
  applicationName: "Nox",
  alternates: { canonical: "/" },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: siteUrl,
    siteName: "Nox APIS",
    locale: "ar_EG",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Nox APIS — NEXUS OF XPERIENCE" }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
};

export const viewport: Viewport = {
  themeColor: "#111315",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:`(()=>{document.documentElement.dataset.theme="dark";document.documentElement.style.colorScheme="dark";try{localStorage.setItem("nox-theme","dark")}catch{}})()`}} /></head><body>{children}</body></html>;
}
