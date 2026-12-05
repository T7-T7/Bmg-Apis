import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { Geist_Mono, IBM_Plex_Sans_Arabic, Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-ibm-plex-arabic", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Nox — منصة واجهات برمجية موحّدة",
  description:
    "منصة Nox لواجهات API وخدمات الذكاء الاصطناعي، مع إدارة الوصول والاستخدام من بوابة موحّدة.",
  applicationName: "NOX APIS",
  metadataBase: new URL("https://nox.bmg-inc.web.id"),
  openGraph: {
    title: "NOX APIS — NEXUS OF XPERIENCE",
    description: "بوابة موحّدة لخدمات تطبيقاتك.",
    type: "website",
    siteName: "NOX APIS",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${inter.variable} ${arabic.variable} ${geistMono.variable}`}>
      <body>
        <Script id="nox-theme-init" strategy="beforeInteractive">{`
          (() => {
            try {
              const saved = localStorage.getItem("nox-theme");
              const preference = saved === "light" || saved === "dark" ? saved : "system";
              const resolved = preference === "system"
                ? (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
                : preference;
              document.documentElement.dataset.theme = resolved;
            } catch {}
          })();
        `}</Script>
        {children}
      </body>
    </html>
  );
}
