import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { IntroLoader } from "@/components/intro/IntroLoader";
import { introHeadScript } from "@/components/intro/config";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL("https://mastermind.scalestacklab.online"),
  title: "Master Mind",
  description:
    "Master Mind is a digital production company crafting standout video editing, motion graphics, and graphic design that make brands unforgettable.",
  openGraph: {
    title: "Master Mind",
    description:
      "Video editing, graphic design & creative production that makes your brand unforgettable.",
    siteName: "Master Mind",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // suppressHydrationWarning: the intro's head script adds classes to <html> before React loads
    <html lang="en" className="dark scroll-smooth" suppressHydrationWarning>
      <head>
        {/* Intro: decides before first paint whether the intro plays (once per tab) */}
        <script dangerouslySetInnerHTML={{ __html: introHeadScript }} />
        {/* Intro font: Clash Display (free, Fontshare). Remove these and edit --mm-font in intro.css to change it */}
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=clash-display@600,700&display=swap"
        />
      </head>
      <body
        className={`${inter.variable} font-sans bg-surface-50 text-white antialiased`}
      >
        <IntroLoader />
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
