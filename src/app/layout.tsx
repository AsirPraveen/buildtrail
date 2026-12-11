import type { Metadata, Viewport } from "next";
import { Archivo, Inter, JetBrains_Mono } from "next/font/google";
import { CompanyProvider } from "@/components/site/CompanyProvider";
import { companyAtBuild } from "@/lib/company-build";
import { introScript } from "@/lib/intro";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", weight: ["500", "600", "700", "800"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jb", weight: ["400", "500", "600"] });

export async function generateMetadata(): Promise<Metadata> {
  const c = await companyAtBuild();
  const description = c.intro?.split(". ")[0] ?? `${c.tagline} — every stage of your home on record.`;
  return {
    metadataBase: new URL("https://buildtrail-1de2b.web.app"),
    title: { default: `${c.name} — ${c.tagline}`, template: `%s · ${c.name}` },
    description,
    openGraph: { type: "website", siteName: c.name, description },
  };
}

export const viewport: Viewport = { themeColor: "#f5f3ee" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const company = await companyAtBuild();
  return (
    <html lang="en" suppressHydrationWarning className={`${archivo.variable} ${inter.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>
        <CompanyProvider initial={company}>{children}</CompanyProvider>
      </body>
    </html>
  );
}
