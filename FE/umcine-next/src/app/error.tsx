"use client";
export default function ErrorPage({ reset }: { reset: () => void }) { return <main role="alert" className="p-8"><h1>화면을 불러오지 못했어요.</h1><p>서버 연결과 환경 설정을 확인해 주세요.</p><button onClick={reset}>다시 시도</button></main>; }
