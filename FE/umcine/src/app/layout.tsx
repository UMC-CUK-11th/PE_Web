import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Header } from "../components/layout/header";
import { Footer } from "../components/layout/footer";
import { Providers } from "./providers";
import "../index.css";

export const metadata: Metadata = {
  title: "UMCine",
  description: "영화를 검색하고 평점과 후기를 남기는 UMCine",
};

// The shell and routes render on the server; interactive UI uses client boundaries.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <div id="root">
          <Providers>
            <Header />
            {children}
            <Footer />
          </Providers>
        </div>
      </body>
    </html>
  );
}
