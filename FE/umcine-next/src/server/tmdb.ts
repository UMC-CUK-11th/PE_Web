import "server-only";
import { io } from "next/cache";
export async function fetchTmdb(path: string, params = new URLSearchParams()) {
  // TMDB responses are request-time data, including any library timing reads.
  await io();
  const token = process.env.TMDB_ACCESS_TOKEN;
  if (!token) throw new Error("TMDB_ACCESS_TOKEN 환경 변수가 필요해요.");
  const url = new URL(path, (process.env.TMDB_API_BASE_URL || "https://api.themoviedb.org/3").replace(/\/+$/, "") + "/");
  url.search = params.toString();
  return fetch(url, { headers: { Authorization: "Bearer " + token }, cache: "no-store", signal: AbortSignal.timeout(15000) });
}
