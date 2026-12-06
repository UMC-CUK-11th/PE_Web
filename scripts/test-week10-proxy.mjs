import assert from "node:assert/strict";
import http from "node:http";
import { once } from "node:events";
import { test } from "node:test";
import { GET, POST, PATCH, DELETE } from "../FE/umcine-next/src/app/api/backend/[...path]/route.ts";

test("배포용 API 프록시: 실제 HTTP 서버로 전달·오류·캐시 경계를 검증한다", async t => {
  const previous = { backend: process.env.BACKEND_API_BASE_URL, mode: process.env.NODE_ENV };
  const received = [];
  const server = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const entry = { url: req.url, method: req.method, headers: req.headers, body: Buffer.concat(chunks).toString() };
    received.push(entry);
    if (req.url === "/favorites/302") {
      res.writeHead(302, { Location: "https://example.invalid/never-follow" }).end();
      return;
    }
    if (req.method === "DELETE") { res.writeHead(204).end(); return; }
    const status = req.url === "/members/me" && !req.headers.authorization ? 401
      : req.url === "/ratings/409" ? 409 : req.method === "POST" ? 201 : 200;
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(status === 401 ? { code: "AUTH401_2" }
      : status === 409 ? { code: "RATING409_1" } : { ok: true }));
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  process.env.NODE_ENV = "production";
  process.env.BACKEND_API_BASE_URL = `http://127.0.0.1:${server.address().port}`;
  const call = (handler, method, path, options = {}) => handler(
    new Request("https://frontend.example/api/backend/" + path.map(encodeURIComponent).join("/") + (options.query || ""), {
      method, headers: options.headers, body: options.body,
    }), { params: Promise.resolve({ path }) });
  try {
    await t.test("회원가입 POST의 JSON과 상태 201을 보존한다", async () => {
      const body = JSON.stringify({ nickname: "배포테스트" });
      const response = await call(POST, "POST", ["members"], { body, headers: { "Content-Type": "application/json" } });
      assert.equal(response.status, 201);
      assert.equal(received.at(-1).body, body);
      assert.match(received.at(-1).headers["content-type"], /application\/json/);
    });
    await t.test("Bearer·쿼리를 전달하고 Cookie를 전달하지 않으며 응답을 캐시하지 않는다", async () => {
      const response = await call(GET, "GET", ["favorites"], {
        query: "?page=2", headers: { Authorization: "Bearer synthetic-test-token", Cookie: "unrelated=test" },
      });
      assert.equal(response.status, 200);
      assert.equal(received.at(-1).url, "/favorites?page=2");
      assert.equal(received.at(-1).headers.authorization, "Bearer synthetic-test-token");
      assert.equal(received.at(-1).headers.cookie, undefined);
      assert.equal(response.headers.get("cache-control"), "private, no-store");
    });
    await t.test("무토큰 401과 오류 코드를 보존한다", async () => {
      const response = await call(GET, "GET", ["members", "me"]);
      assert.equal(response.status, 401);
      assert.equal((await response.json()).code, "AUTH401_2");
    });
    await t.test("충돌 409와 오류 코드를 보존한다", async () => {
      const response = await call(PATCH, "PATCH", ["ratings", "409"], { body: "{}" });
      assert.equal(response.status, 409);
      assert.equal((await response.json()).code, "RATING409_1");
    });
    await t.test("수정 PATCH와 본문 없는 DELETE 204를 전달한다", async () => {
      assert.equal((await call(PATCH, "PATCH", ["members", "me"], {
        body: '{"nickname":"새이름"}', headers: { Authorization: "Bearer synthetic-test-token" },
      })).status, 200);
      assert.equal(received.at(-1).method, "PATCH");
      const response = await call(DELETE, "DELETE", ["ratings", "7"]);
      assert.equal(received.at(-1).method, "DELETE");
      assert.equal(response.status, 204);
      assert.equal(await response.text(), "");
    });
    await t.test("한글·이메일의 URL 경로를 인코딩해 전달한다", async () => {
      assert.equal((await call(GET, "GET", ["members", "nickname", "영화 팬"])).status, 200);
      assert.equal(received.at(-1).url, "/members/nickname/" + encodeURIComponent("영화 팬"));
      assert.equal((await call(GET, "GET", ["members", "email", "test+tag@example.com"])).status, 200);
      assert.equal(received.at(-1).url, "/members/email/" + encodeURIComponent("test+tag@example.com"));
    });
    await t.test("미지원 경로·경로 이동을 백엔드에 보내지 않는다", async () => {
      const before = received.length;
      for (const path of [["v3", "api-docs"], ["members", "email", ".."], ["members", "email", "a/b"]]) {
        assert.equal((await call(GET, "GET", path)).status, 404);
      }
      assert.equal(received.length, before);
    });
    await t.test("백엔드 리다이렉트를 따라가지 않는다", async () => {
      assert.equal((await call(GET, "GET", ["favorites", "302"])).status, 502);
    });
    await t.test("운영 주소 누락은 503, 잘못된 주소는 502이며 설정을 노출하지 않는다", async () => {
      const configured = process.env.BACKEND_API_BASE_URL;
      delete process.env.BACKEND_API_BASE_URL;
      assert.equal((await call(GET, "GET", ["favorites"])).status, 503);
      process.env.BACKEND_API_BASE_URL = "file:///etc/passwd";
      const response = await call(GET, "GET", ["favorites"]);
      assert.equal(response.status, 502);
      assert.ok(!(await response.text()).includes("/etc/passwd"));
      process.env.BACKEND_API_BASE_URL = configured;
    });
  } finally {
    if (previous.backend === undefined) delete process.env.BACKEND_API_BASE_URL;
    else process.env.BACKEND_API_BASE_URL = previous.backend;
    if (previous.mode === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous.mode;
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});
