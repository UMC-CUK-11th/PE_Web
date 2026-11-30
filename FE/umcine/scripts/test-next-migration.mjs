import assert from "node:assert/strict";

// Run against `pnpm start` to catch production-only routing/SSR failures.
const baseUrl = process.env.MIGRATION_BASE_URL ?? "http://localhost:5173";
const cases = [
  ["/", 200, "영화 목록"],
  ["/search", 200, "어떤 영화를 찾고 있나요?"],
  ["/search?query=" + encodeURIComponent("아이언맨"), 200, "아이언맨"],
  ["/movies/1726", 200, "영화 상세 정보를 불러오는 중이에요."],
  ["/movies/not-a-number", 200, "올바르지 않은 영화 번호예요."],
  ["/login", 200, "login-email"],
  ["/signup", 200, "signup-password-confirm"],
  ["/mypage", 200, "내 정보를 불러오는 중이에요."],
  ["/mypage/edit", 200, "내 정보를 불러오는 중이에요."],
  ["/migration-route-missing", 404, "페이지를 찾을 수 없어요."],
];

const results = await Promise.allSettled(cases.map(async ([path, status, content]) => {
  const response = await fetch(new URL(path, baseUrl), { signal: AbortSignal.timeout(20000) });
  const html = await response.text();
  assert.equal(response.status, status, `${path}: unexpected HTTP status`);
  assert.ok(html.includes(content), `${path}: expected page content is missing`);
  assert.doesNotMatch(html, /(?:window|localStorage|sessionStorage) is not defined/);
  console.log(`PASS ${response.status} ${path}`);
}));

for (const result of results) {
  if (result.status === "rejected") {
    console.error(result.reason);
    process.exitCode = 1;
  }
}
if (!process.exitCode) console.log(`Passed ${cases.length} direct-access and SSR checks.`);
