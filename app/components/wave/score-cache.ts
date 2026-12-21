import type { Entry } from "./scores";

const lifetimeMs = 15_000;

// One copy per browser tab and one per server instance. Only the public top ten
// are shared. A player's run, initials in progress and replay stay separate.
export function createScoreCache() {
  let entries: Entry[] | null = null;
  let expires = 0;
  let pending: Promise<Entry[]> | null = null;

  function peek() {
    return Date.now() < expires ? entries : null;
  }

  function replace(next: Entry[]) {
    entries = next;
    expires = Date.now() + lifetimeMs;
    pending = null;
    return next;
  }

  function read(load: () => Promise<Entry[]>) {
    const saved = peek();
    if (saved) return Promise.resolve(saved);
    if (pending) return pending;

    const request: Promise<Entry[]> = load()
      .then((rows) => {
        // A score submission may have delivered newer rows during this read.
        if (pending !== request && entries) return entries;
        return replace(rows);
      })
      .finally(() => {
        if (pending === request) pending = null;
      });
    pending = request;
    return request;
  }

  return { peek, read, replace };
}
