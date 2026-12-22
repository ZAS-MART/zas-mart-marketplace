
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ZAS MART",
  description: "Online Marketplace for Bangladesh and Malaysia",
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
