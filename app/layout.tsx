import type { Metadata } from "next";
import "./globals.css";
import "./public-shell.css";

export const metadata: Metadata = {
  title: "Nox — واجهة موحّدة لخدمات API",
  description: "Nox منصة API للمطورين وصنّاع المنتجات. اتصل بخدمات الذكاء الاصطناعي من واجهة واحدة، مع توثيق واضح وتكامل أبسط.",
  applicationName: "NOX APIS",
  metadataBase: new URL("https://nox.bmg-inc.web.id"),
  openGraph: {
    title: "Nox — واجهة موحّدة لخدمات API",
    description: "خدمات الذكاء الاصطناعي. واجهة واحدة. تكامل أبسط.",
    type: "website",
    siteName: "NOX APIS",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl" data-theme="dark"><body>{children}</body></html>;
}
