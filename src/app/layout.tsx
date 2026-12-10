import type { Metadata } from "next";
// ฟอนต์ไทยจาก npm (ไม่ต้องโหลดจาก Google ตอน build)
import "@fontsource/ibm-plex-sans-thai/400.css";
import "@fontsource/ibm-plex-sans-thai/500.css";
import "@fontsource/ibm-plex-sans-thai/600.css";
import "@fontsource/ibm-plex-sans-thai/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Student Performance Tracker",
  description: "ระบบติดตามผลการเรียน งานที่ได้รับมอบหมาย และการสอบของนักศึกษา",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
