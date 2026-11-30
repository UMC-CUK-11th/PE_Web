import Link from "next/link";
import Image from "next/image";
import ClickButton from "./components/click-button";

export default function HomePage() {
  return <main className="mx-auto max-w-4xl px-6 py-16">
    <Image src="/next.svg" alt="Next.js" width={180} height={38} priority />
    <h1 className="mt-8 text-4xl font-bold">Next.js App Router 실습</h1>
    <p className="mt-4 text-slate-600">이 페이지는 서버 컴포넌트이고, 버튼만 클라이언트 컴포넌트예요.</p>
    <ClickButton />
    <div className="mt-8 flex gap-5 text-blue-700"><Link href="/new">정적 생성 목록 보기 →</Link><Link href="/1">요청 시 렌더링 페이지 보기 →</Link></div>
  </main>;
}
