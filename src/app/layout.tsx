import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ZAS MART | Bangladesh & Malaysia Marketplace",
  description: "বাংলাদেশ ও মালয়েশিয়ার ক্রেতা-বিক্রেতাদের অনলাইন মার্কেটপ্লেস।",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="bn"><body>{children}</body></html>;
}
