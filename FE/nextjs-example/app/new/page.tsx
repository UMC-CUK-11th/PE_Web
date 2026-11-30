import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPosts } from "../../src/posts";

export const metadata: Metadata = { title: "새 글 목록" };

export default async function NewPostsPage() {
  const posts = await getPosts();
  return <main className="mx-auto max-w-4xl px-6 py-12">
    <h1 className="text-3xl font-bold">새 글 목록</h1>
    <p className="mt-2 text-slate-600">서버 컴포넌트에서 fetch하고 1시간 동안 캐시해요.</p>
    <Image src="/next.svg" alt="Next.js 로고" width={120} height={26} className="my-6" />
    <ul className="space-y-4">{posts.map((post) => <li key={post.id} className="rounded-xl border bg-white p-5">
      <Link href={`/${post.id}`} className="font-bold text-blue-700">{post.title}</Link>
      <p className="mt-2 text-slate-600">{post.body}</p>
    </li>)}</ul>
  </main>;
}
