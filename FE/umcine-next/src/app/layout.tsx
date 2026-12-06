import type { Metadata } from "next";
import { Geist } from "next/font/google";
import type { ReactNode } from "react";
import Providers from "./providers";
import { Header } from "../components/layout/header";
import { Footer } from "../components/layout/footer";
import "../index.css";
const geist = Geist({ subsets: ["latin"], display: "swap" });
export const metadata: Metadata = {
  title: { default: "UMCine | 영화 목록", template: "%s | UMCine" },
  description: "영화를 검색하고, 즐겨찾기와 평점으로 나만의 영화 기록을 남겨요.",
  openGraph: { title: "UMCine", description: "나만의 영화 기록을 만나는 곳", type: "website" },
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="ko"><body className={geist.className}><Providers><Header />{children}<Footer /></Providers></body></html>;
}
