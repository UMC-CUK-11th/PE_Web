import Link from "next/link";

export default function NotFound() {
  return <main className="mx-auto max-w-3xl px-6 py-20 text-center">
    <h1 className="text-3xl font-bold">게시글을 찾을 수 없어요.</h1>
    <Link href="/new" className="mt-5 inline-block text-blue-700">목록으로 돌아가기</Link>
  </main>;
}
