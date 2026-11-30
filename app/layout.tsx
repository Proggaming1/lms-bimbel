import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Portal LMS & CBT Online",
  description: "Sistem Pembelajaran dan Ujian Berbasis Komputer",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
