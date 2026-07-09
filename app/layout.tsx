import type { Metadata } from "next";
import "./globals.css";
import SiteSignature from "@/components/SiteSignature";

export const metadata: Metadata = {
  title: "T1 Fan Project Archive",
  description: "Timeline lưu trữ các dự án fan project của T1",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <SiteSignature />
        {children}
      </body>
    </html>
  );
}
