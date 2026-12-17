import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import { JsonLd } from "@/components/JsonLd";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Remote Poslovi | Remote rad sa Balkana",
    template: "%s | Remote Poslovi",
  },
  description:
    "Kurirana baza servisa za remote rad, freelance, CV, učenje, poreze i plate za Srbiju, Hrvatsku, BiH, Crnu Goru, Severnu Makedoniju, Sloveniju, Kosovo i Albaniju.",
  keywords: [
    "remote poslovi",
    "posao od kuce",
    "freelance srbija",
    "rad od kuće hrvatska",
    "posao bih",
    "remote jobs balkans",
    "remote jobs serbia",
    "remote alati",
    "cv alati",
    "kursevi",
    "frilenseri porez",
  ],
  applicationName: SITE_NAME,
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#17312a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="sr-Latn"
      className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable} h-full scroll-smooth antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#f6f7f3] font-sans text-[#17312a] selection:bg-[#cbe3cf] selection:text-[#112a23]">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE_NAME,
            url: SITE_URL,
            potentialAction: {
              "@type": "SearchAction",
              target: `${SITE_URL}/izvori?q={search_term_string}`,
              "query-input": "required name=search_term_string",
            },
          }}
        />
        <header className="job-top"><div className="remote-bound"><a className="sr-only focus:not-sr-only" href="#sadrzaj">Preskočite na sadržaj</a><Link className="job-brand" href="/"><span aria-hidden>R</span> Remote poslovi</Link></div></header>
        <div id="sadrzaj" className="flex-1">
          {children}
        </div>
        <footer className="job-footer"><div className="remote-bound">Remote poslovi <span>Prijava se podnosi kod izvora.</span></div></footer>
      </body>
    </html>
  );
}
