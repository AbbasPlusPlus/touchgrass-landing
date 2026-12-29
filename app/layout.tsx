import type { Metadata, Viewport } from "next";
import { Geist_Mono, Instrument_Serif } from "next/font/google";
import { deployedUrl, site } from "@/lib/site";
import "./globals.css";

const serif = Instrument_Serif({ weight: "400", subsets: ["latin"], variable: "--serif" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--mono" });

export const metadata: Metadata = {
  metadataBase: new URL(deployedUrl),
  title: `${site.name} — a break reminder for macOS`,
  description: site.tagline,
  applicationName: site.name,
  keywords: ["break reminder", "macOS", "eye strain", "20-20-20", "menu bar app", "screen breaks"],
  icons: { icon: "/mark.svg", apple: "/mark.svg" },
  openGraph: {
    type: "website",
    url: deployedUrl,
    siteName: site.name,
    title: `${site.name} — a break reminder for macOS`,
    description: site.tagline,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} for macOS`,
    description: site.tagline,
  },
};

export const viewport: Viewport = {
  themeColor: "#8fcdf0",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
