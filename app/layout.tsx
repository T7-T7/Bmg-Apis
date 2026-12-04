import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = "https://nox.bmg-inc.web.id";
const siteTitle = "Noxus Cloud";
const siteDescription =
  "Noxus Cloud — More Than Just Cloud. منصة خدمات سحابية وواجهات API للمطورين.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteTitle, template: "%s | Noxus Cloud" },
  description: siteDescription,
  applicationName: "Noxus Cloud",
  icons: { icon: "/noxus-cloud.svg", shortcut: "/noxus-cloud.svg", apple: "/noxus-cloud.svg" },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: siteUrl,
    siteName: "Noxus Cloud",
    locale: "ar_EG",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Noxus Cloud — More Than Just Cloud" }],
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
  themeColor: "#020D0A",
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const themeScript = `(()=>{try{const saved=localStorage.getItem("nox-theme");const theme=saved==="light"?"light":"dark";const root=document.documentElement;root.dataset.theme=theme;root.style.colorScheme=theme;const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute("content",theme==="dark"?"#020D0A":"#EEF7F2")}catch{document.documentElement.dataset.theme="dark";document.documentElement.style.colorScheme="dark"}})()`;
  return <html lang="ar" dir="rtl" data-theme="dark" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:themeScript}} /></head><body>{children}</body></html>;
}
