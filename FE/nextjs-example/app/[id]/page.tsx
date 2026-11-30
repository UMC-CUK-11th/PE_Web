import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost } from "../../src/posts";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "게시글 상세" };

export default async function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getPost(id);
  if (!post) notFound();
  return <main className="mx-auto max-w-3xl px-6 py-12">
    <Link href="/new" className="text-sm text-blue-700">← 목록으로</Link>
    <h1 className="mt-6 text-3xl font-bold">{post.title}</h1>
    <p className="mt-5 leading-8 text-slate-700">{post.body}</p>
    <p className="mt-8 text-sm text-slate-500">이 페이지는 요청 때마다 서버에서 데이터를 가져와요.</p>
  </main>;
}
