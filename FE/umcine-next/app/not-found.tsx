import Link from "next/link";

export default function NotFound() {
  return <main className="mx-auto max-w-7xl px-6 py-20 text-center">
    <h1 className="text-2xl font-bold">페이지를 찾을 수 없어요.</h1>
    <p className="mt-3 text-slate-600">위의 영화 또는 검색 메뉴로 이동해 주세요.</p>
    <Link href="/" className="mt-5 inline-block text-blue-700">영화 목록</Link>
  </main>;
}
