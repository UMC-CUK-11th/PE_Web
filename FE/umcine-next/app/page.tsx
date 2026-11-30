import { Suspense } from "react";
import HomeClient from "./home-client";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return <Suspense fallback={<main className="p-12 text-center">영화 목록을 불러오는 중이에요.</main>}><HomeClient /></Suspense>;
}
