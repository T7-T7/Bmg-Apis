import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
