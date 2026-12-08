import type { Metadata } from "next";
import {
  Caveat,
  Crimson_Pro,
  Lora,
  Recursive,
  Spline_Sans_Mono,
} from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const crimsonPro = Crimson_Pro({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-crimson-pro",
  display: "swap",
});

const recursive = Recursive({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-recursive",
  display: "swap",
});

const splineMono = Spline_Sans_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-spline-mono",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Legit — Pohon Karier Hukum Indonesia",
  description:
    "Alat refleksi minat karier hukum berbasis literatur untuk mahasiswa Fakultas Hukum Indonesia — 45 skenario kampus, 16 Pohon Karier Hukum, dan peluang terkurasi bersama Tunas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${crimsonPro.variable} ${recursive.variable} ${splineMono.variable} ${lora.variable} ${caveat.variable}`}
    >
      <body className="min-h-screen bg-light-background text-light-on-background antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
