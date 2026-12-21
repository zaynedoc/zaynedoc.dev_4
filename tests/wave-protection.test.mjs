import assert from "node:assert/strict";
import test from "node:test";
import { clientId, createRequestLimit, readSubmission, runId, sameOrigin } from "../app/api/wave/protection.ts";

const url = "https://game.example/api/wave";
const type = { "content-type": "application/json" };

test("only Vercel's own address is trusted and raw addresses stay out of client IDs", () => {
  const original = process.env.VERCEL;
  const first = new Headers({ "x-vercel-forwarded-for": "192.0.2.1" });
  const second = new Headers({ "x-vercel-forwarded-for": "192.0.2.2" });
  try {
    delete process.env.VERCEL;
    assert.equal(clientId(first, "test"), clientId(second, "test"));
    process.env.VERCEL = "1";
    const id = clientId(first, "test");
    assert.match(id, /^[a-f0-9]{64}$/);
    assert.notEqual(id, clientId(second, "test"));
    assert.notEqual(id, clientId(first, "another"));
    first.set("x-forwarded-for", "192.0.2.99");
    assert.equal(id, clientId(first, "test"));
    first.set("x-vercel-forwarded-for", "192.0.2.1,192.0.2.2");
    assert.equal(clientId(first, "test"), clientId(new Headers(), "test"));
  } finally {
    if (original === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = original;
  }
});

test("a replay fingerprint depends on the run and excludes the initials", () => {
  const id = runId("hard", 95, "101");
  assert.equal(id, runId("hard", 95, "101"));
  assert.notEqual(id, runId("easy", 95, "101"));
  assert.notEqual(id, runId("hard", 96, "101"));
  assert.notEqual(id, runId("hard", 95, "100"));
});

test("the early limit isolates callers and resets after a minute", () => {
  const limit = createRequestLimit(2);
  assert.equal(limit("a", 0), 0);
  assert.equal(limit("a", 500), 0);
  assert.equal(limit("a", 1100), 59);
  assert.equal(limit("b", 1100), 0);
  assert.equal(limit("a", 59999), 1);
  assert.equal(limit("a", 60000), 0);
});

test("cross-origin browser submissions are refused", () => {
  const check = (headers) => sameOrigin(new Request(url, { headers }));
  assert.equal(check({ origin: "https://game.example", "sec-fetch-site": "same-origin" }), true);
  assert.equal(check({ origin: "https://other.example" }), false);
  assert.equal(check({ origin: "null" }), false);
  assert.equal(check({ "sec-fetch-site": "cross-site" }), false);
  assert.equal(check({ "sec-fetch-site": "same-site" }), false);
});

test("submissions require bounded JSON, including streamed bodies without Content-Length", async () => {
  const read = (body, headers = type) => readSubmission(new Request(url, {
    method: "POST", body, headers, duplex: "half",
  }), 32);
  assert.equal((await read('{"initials":"ABC"}')).initials, "ABC");
  assert.equal((await read("{")).status, 400);
  assert.equal((await read("{}", { "content-type": "application/jsonp" })).status, 415);
  assert.equal((await read("{}", { ...type, "content-encoding": "gzip" })).status, 415);
  assert.equal((await read("{}", { ...type, "content-length": "100" })).status, 413);
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(16));
      controller.enqueue(new Uint8Array(17));
      controller.close();
    },
  });
  assert.equal((await read(stream)).status, 413);
});
