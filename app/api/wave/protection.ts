import { createHash, createHmac } from "node:crypto";
import { isIP } from "node:net";

// Only Vercel supplies this trusted address. Local callers share one bucket.
export function clientId(headers: Headers, secret: string) {
  const value = process.env.VERCEL === "1" ? headers.get("x-vercel-forwarded-for")?.trim() ?? "" : "";
  const address = isIP(value) ? value : "shared";
  return createHmac("sha256", secret).update("wave-client:" + address).digest("hex");
}

export function runId(mode: string, seed: number, inputs: string) {
  return createHash("sha256").update(`${mode}:${seed}:${inputs}`).digest("hex");
}

// Shed traffic before reading a body or simulating a replay. Supabase enforces
// the rolling write limit across every instance, even after a cold start.
export function createRequestLimit(limit: number) {
  const counts = new Map<string, number>();
  let reset = 0;
  return (client: string, now = Date.now()) => {
    if (now >= reset) {
      counts.clear();
      reset = now + 60_000;
    }
    const count = counts.get(client) ?? 0;
    if (count >= limit || (!count && counts.size >= 4096)) return Math.ceil((reset - now) / 1000);
    counts.set(client, count + 1);
    return 0;
  };
}

export function sameOrigin(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const url = new URL(request.url);
  return origin === `${url.protocol}//${request.headers.get("host") ?? url.host}`;
}

// Check actual bytes as well as Content-Length, including chunked requests.
export async function readSubmission(request: Request, maxBytes: number) {
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/json" || request.headers.has("content-encoding")) {
    return new Response(null, { status: 415 });
  }
  if (Number(request.headers.get("content-length")) > maxBytes) return new Response(null, { status: 413 });
  const reader = request.body?.getReader();
  if (!reader) return new Response(null, { status: 400 });
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    void reader.cancel().catch(() => {});
  }, 5000);
  try {
    const chunks: Uint8Array[] = [];
    let length = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (timedOut) return new Response(null, { status: 408 });
      if (done) break;
      length += value.byteLength;
      if (length > maxBytes) {
        void reader.cancel().catch(() => {});
        return new Response(null, { status: 413 });
      }
      chunks.push(value);
    }
    const parsed = JSON.parse(Buffer.concat(chunks, length).toString("utf8"));
    return { initials: parsed?.initials, result: parsed?.result };
  } catch {
    return new Response(null, { status: timedOut ? 408 : 400 });
  } finally {
    clearTimeout(timer);
    reader.releaseLock();
  }
}
