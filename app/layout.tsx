import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NOX APIS — One gateway. More possibilities.",
  description:
    "A unified API platform for developers. Connect to AI services through one consistent gateway with managed access and usage controls.",
  applicationName: "NOX APIS",
  metadataBase: new URL("https://nox.bmg-inc.web.id"),
  openGraph: {
    title: "NOX APIS — NEXUS OF XPERIENCE",
    description: "One gateway for the services your products depend on.",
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
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
