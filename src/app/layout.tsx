import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CountryCurrencyProvider, LanguageProvider } from "./sections/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "REVA — Luxury Fashion House | Premium Abayas & Women's Fashion",
  description: "Experience quiet luxury with REVA's editorial collections. Sophisticated, minimal, and timeless women's fashion and abayas designed for the modern woman.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#351E28]">
        <LanguageProvider>
          <CountryCurrencyProvider>
            {children}
          </CountryCurrencyProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

