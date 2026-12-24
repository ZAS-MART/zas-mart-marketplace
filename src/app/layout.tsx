import type { Metadata } from "next";
import "./globals.css";
import PWARegister from "./pwa-register";

export const metadata: Metadata = {
  title: "ZAS MART | Bangladesh & Malaysia Marketplace",
  description: "বাংলাদেশ ও মালয়েশিয়ার ক্রেতা-বিক্রেতাদের অনলাইন মার্কেটপ্লেস।",
  applicationName: "ZAS MART",
  manifest: "/manifest.webmanifest",
  themeColor: "#123c2c",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "ZAS MART" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="bn"><body><PWARegister />{children}</body></html>;
}
