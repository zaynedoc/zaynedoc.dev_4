import { hardMode, WaveRun } from "../../components/wave/course";
import { createScoreCache } from "../../components/wave/score-cache";
import { type Entry, isResult, maxColumns, validInitials } from "../../components/wave/scores";
import { clientId, createRequestLimit, readSubmission, runId, sameOrigin } from "./protection";

const board = createScoreCache();
const limit = 20;
const limitReads = createRequestLimit(120);
const limitPosts = createRequestLimit(12);
type Submission = { accepted: boolean; entries: Entry[] } | { retryAfter: number } | { duplicate: true };

function slowDown(seconds: number) {
  return new Response(null, {
    status: 429,
    headers: { "Retry-After": String(seconds), "Cache-Control": "no-store" },
  });
}

async function rpc<T>(name: "wave_top_scores" | "submit_wave_score", params?: Record<string, string | number>): Promise<T> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Missing Supabase server configuration");

  const endpoint = new URL(`/rest/v1/rpc/${name}`, url);
  if (endpoint.protocol !== "https:" && endpoint.hostname !== "127.0.0.1") {
    throw new Error("Insecure database connection");
  }
  const response = await fetch(endpoint, {
    method: params ? "POST" : "GET",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: params ? JSON.stringify(params) : undefined,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Supabase ${name} returned ${response.status}`);
  return response.json();
}

function unavailable() {
  console.error("Wave leaderboard unavailable");
  return new Response(null, { status: 503, headers: { "Retry-After": "5" } });
}

function displayRows(rows: Entry[]) {
  if (process.env.NODE_ENV !== "development" || rows.length >= limit) return rows;

  // Fill only empty spots, so samples never displace real players or reserve initials.
  const hardScore = (distance: number) => Math.floor(distance * hardMode.multiplier);
  const samples: Entry[] = [
    { initials: "ACE", score: hardScore(4740), mode: "hard" },
    { initials: "SKY", score: 9784, mode: "easy" },
    { initials: "JUN", score: hardScore(2247), mode: "hard" },
    { initials: "NEO", score: hardScore(1284), mode: "hard" },
    { initials: "MAX", score: 2440, mode: "easy" },
    { initials: "LUX", score: hardScore(459), mode: "hard" },
    { initials: "KAI", score: 893, mode: "easy" },
    { initials: "SOL", score: 426, mode: "easy" },
    { initials: "ION", score: hardScore(74), mode: "hard" },
    { initials: "DOT", score: 78, mode: "easy" },
    { initials: "RIO", score: hardScore(860), mode: "hard" },
    { initials: "SUN", score: 1780, mode: "easy" },
    { initials: "EVE", score: 1130, mode: "easy" },
    { initials: "ASH", score: hardScore(204), mode: "hard" },
    { initials: "ROX", score: 642, mode: "easy" },
    { initials: "ZEN", score: 510, mode: "easy" },
    { initials: "NIA", score: hardScore(93), mode: "hard" },
    { initials: "FIN", score: 238, mode: "easy" },
    { initials: "JET", score: hardScore(34), mode: "hard" },
    { initials: "KIT", score: 59, mode: "easy" },
  ];
  const available = samples.filter(({ initials }) => !rows.some((row) => row.initials === initials));
  return [...rows, ...available.slice(0, limit - rows.length)].sort(
    (a, b) => b.score - a.score || a.initials.localeCompare(b.initials),
  );
}

export async function GET(request: Request) {
  try {
    const secret = process.env.SUPABASE_SECRET_KEY;
    if (!secret) return unavailable();
    const retry = limitReads(clientId(request.headers, secret));
    if (retry) return slowDown(retry);
    const rows = await board.read(() => rpc<Entry[]>("wave_top_scores"));
    return Response.json(displayRows(rows), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return unavailable();
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) return unavailable();
  const client = clientId(request.headers, secret);
  const retry = limitPosts(client);
  if (retry) return slowDown(retry);

  const body = await readSubmission(request, maxColumns + 256);
  if (body instanceof Response) return body;
  const initials = typeof body?.initials === "string" && /^[a-zA-Z]{3}$/.test(body.initials)
    ? body.initials.toUpperCase() : "";
  const result = body?.result;
  if (!validInitials(initials) || !isResult(result)) {
    return new Response(null, { status: 400 });
  }
  const { mode, seed, inputs } = result;
  const expected = mode === "hard" ? Math.floor(inputs.length * hardMode.multiplier) : inputs.length;
  if (result.score !== expected) return new Response(null, { status: 422 });
  const score = WaveRun.replay(mode, seed, inputs);
  if (score === null || score !== result.score) {
    return new Response(null, { status: 422 });
  }

  try {
    const saved = await rpc<Submission>("submit_wave_score", {
      p_initials: initials,
      p_score: score,
      p_mode: mode,
      p_client_id: client,
      p_run_id: runId(mode, seed, inputs),
    });
    if ("retryAfter" in saved) return slowDown(saved.retryAfter);
    if ("duplicate" in saved) return Response.json({ duplicate: true }, { status: 409 });
    board.replace(saved.entries);
    return Response.json(displayRows(saved.entries), { status: saved.accepted ? 200 : 409 });
  } catch {
    return unavailable();
  }
}
