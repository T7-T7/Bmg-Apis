import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nox API",
  description: "Nox API service",
  applicationName: "NOX APIS",
  metadataBase: new URL("https://nox.bmg-inc.web.id"),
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
