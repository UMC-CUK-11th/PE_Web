import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Header } from "../components/layout/header";
import { Providers } from "./providers";
import "../index.css";

export const metadata: Metadata = {
  title: "UMCine",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="ko">
    <body className="min-h-screen bg-[#141517] font-sans text-white">
      <Providers>
        <Header />
        {children}
      </Providers>
    </body>
  </html>;
}
