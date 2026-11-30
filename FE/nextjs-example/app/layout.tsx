import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3000"),
  title: { default: "Next.js 연습", template: "%s | Next.js 연습" },
  description: "App Router의 서버 렌더링과 클라이언트 컴포넌트 실습",
  openGraph: {
    title: "Next.js 연습",
    description: "App Router로 만든 게시글 예제",
    images: ["/opengraph-image"],
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body className={inter.className}>
    <header className="border-b bg-white"><nav className="mx-auto flex max-w-4xl gap-6 px-6 py-5">
      <Link href="/">홈</Link><Link href="/new">새 글 목록</Link><Link href="/1">1번 글</Link>
    </nav></header>
    {children}
  </body></html>;
}
