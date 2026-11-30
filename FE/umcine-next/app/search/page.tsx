import { Suspense } from "react";
import SearchClient from "./search-client";

export const dynamic = "force-dynamic";

export default function SearchRoute() {
  return <Suspense fallback={<main className="p-12 text-center">검색 화면을 불러오는 중이에요.</main>}><SearchClient /></Suspense>;
}
