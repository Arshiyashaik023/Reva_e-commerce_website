import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, Noto_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { CountryCurrencyProvider, LanguageProvider, CartProvider } from "./sections/Navbar";
import Footer from "@/components/Footer";
import FloatingElements from "@/components/FloatingElements";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const notoArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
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
      className={`${inter.variable} ${cormorant.variable} ${notoArabic.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#351E28]">
        <LanguageProvider>
          <CountryCurrencyProvider>
            <CartProvider>
              <div className="flex flex-col min-h-screen">
                <div className="flex-grow w-full">
                  {children}
                </div>
                <Footer />
                <FloatingElements />
              </div>
            </CartProvider>
          </CountryCurrencyProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

