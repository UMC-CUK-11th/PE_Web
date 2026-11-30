import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "../src/components/layout/header";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "UMCine", template: "%s | UMCine" },
  description: "영화를 찾고 감상과 평점을 기록하는 UMCine",
  openGraph: {
    title: "UMCine",
    description: "영화를 찾고 감상과 평점을 기록해요.",
    images: ["/images/logos/tmdb-logo.svg"],
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
    <Providers>
      <Header />
      {children}
      <footer className="border-t border-slate-200 px-6 py-8 text-center text-xs text-slate-500">
        <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer" className="inline-block">
          <img src="/images/logos/tmdb-logo.svg" alt="TMDB" className="mx-auto mb-3 w-28" />
        </a>
        <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
        <Link href="/" className="sr-only">홈</Link>
      </footer>
    </Providers>
  </body></html>;
}
