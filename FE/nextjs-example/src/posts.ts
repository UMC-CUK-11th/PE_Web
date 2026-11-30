export interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

const fallbackPosts: Post[] = [
  { userId: 1, id: 1, title: "App Router 시작하기", body: "공통 레이아웃과 페이지 파일을 사용합니다." },
  { userId: 1, id: 2, title: "서버 컴포넌트", body: "서버에서 데이터를 가져와 화면을 만듭니다." },
];

export async function getPosts(): Promise<Post[]> {
  try {
    const response = await fetch("https://jsonplaceholder.typicode.com/posts?_limit=8", {
      next: { revalidate: 3600 },
    });
    if (!response.ok) throw new Error("게시글 요청 실패");
    return response.json();
  } catch {
    return fallbackPosts;
  }
}

export async function getPost(id: string): Promise<Post | null> {
  try {
    const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${encodeURIComponent(id)}`, {
      cache: "no-store",
    });
    if (!response.ok) return null;
    return response.json();
  } catch {
    return fallbackPosts.find((post) => post.id === Number(id)) ?? null;
  }
}
