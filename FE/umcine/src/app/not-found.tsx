import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-[933px] bg-[#f6f7f9] p-20">
      <h1>페이지를 찾을 수 없어요.</h1>
      <Link href="/">영화 목록으로 돌아가기</Link>
    </main>
  );
}
