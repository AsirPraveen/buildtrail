import type { Metadata, Viewport } from "next";
import { Archivo, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", weight: ["500", "600", "700", "800"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jb", weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://buildtrail-1de2b.web.app"),
  title: { default: "BuildTrail — construction progress, on record", template: "%s · BuildTrail" },
  description: "One private link per project. Every stage, every measurement, with photos and short clips from site.",
  openGraph: { type: "website", siteName: "BuildTrail" },
};

export const viewport: Viewport = { themeColor: "#f5f3ee" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${inter.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
