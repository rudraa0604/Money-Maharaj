import type { Metadata } from "next";
import { headers } from "next/headers";
import { Inter, Noto_Sans_Devanagari, Poppins } from "next/font/google";
import { getSiteBaseUrl } from "@/frontend/lib/seo";
import { SITE_THEME } from "@/config/theme";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-devanagari",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteBaseUrl()),
  title: "Money Maharaj",
  description: "Smart Investment. Better Future.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html
      lang="hi"
      data-theme={SITE_THEME}
      data-csp-nonce={nonce ? "active" : "none"}
      className={`${poppins.variable} ${inter.variable} ${devanagari.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-warm-white text-navy-soft antialiased">
        {children}
      </body>
    </html>
  );
}
