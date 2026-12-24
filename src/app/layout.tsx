import type { Metadata, Viewport } from "next";
import "./globals.css";
import PWARegister from "./pwa-register";

export const metadata: Metadata = {
  title: "ZAS MART | Bangladesh & Malaysia Marketplace",
  description: "বাংলাদেশ ও মালয়েশিয়ার ক্রেতা-বিক্রেতাদের অনলাইন মার্কেটপ্লেস।",
  applicationName: "ZAS MART",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "ZAS MART" },
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#123c2c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="bn"><body><PWARegister />{children}</body></html>;
}
