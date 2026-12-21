import { useEffect, useRef, useState, type FormEvent } from "react";
import { createScoreCache } from "./score-cache";
import { digits, type Entry, type Result, validInitials } from "./scores";
import hud from "./wave-hud.module.css";
import styles from "./leaderboard.module.css";

const board = createScoreCache();

class ReadLimitError extends Error {}

async function fetchEntries(): Promise<Entry[]> {
  const response = await fetch("/api/wave", { cache: "no-store", signal: AbortSignal.timeout(12_000) });
  if (response.status === 429) throw new ReadLimitError(retryMessage(response));
  if (!response.ok) throw new Error("Could not load scores.");
  return response.json();
}

function retryMessage(response: Response) {
  const seconds = Number(response.headers.get("Retry-After"));
  return seconds > 0 ? `Try again in ${seconds}s.` : "Please wait and retry.";
}

type Props = {
  best: Result | null;
  trigger: HTMLButtonElement;
  onLogged: (result: Result) => void;
  onDismiss: () => void;
};

export function Leaderboard({ best, trigger, onLogged, onDismiss }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const scores = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [entries, setEntries] = useState(board.peek);
  const [initials, setInitials] = useState(best?.loggedAs ?? "");
  const [logged, setLogged] = useState(!!best?.loggedAs);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const panel = dialog.current!;
    panel.focus({ preventScroll: true });

    function outside(event: PointerEvent) {
      const target = event.target as Node;
      if (!panel.contains(target) && !trigger.contains(target)) onDismiss();
    }

    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      onDismiss();
      trigger.focus({ preventScroll: true });
    }

    const controller = new AbortController();
    const { signal } = controller;
    document.addEventListener("pointerdown", outside, { signal });
    document.addEventListener("keydown", escape, { signal });
    // Closing the popup detaches this listener but leaves a shared read running.
    board.read(fetchEntries)
      .then((rows) => {
        if (!signal.aborted) setEntries(rows);
      })
      .catch((error) => {
        if (!signal.aborted) setError(error instanceof ReadLimitError ? error.message : "Could not load scores.");
      });
    return () => {
      controller.abort();
      window.clearTimeout(timer.current);
    };
  }, [onDismiss, trigger]);

  const showEntry = best && !logged && entries !== null;
  const placement = logged && entries
    ? entries.findIndex((row) => row.initials === initials && row.score === best?.score)
    : -1;

  useEffect(() => {
    const list = scores.current;
    if (!list || placement < 0) return;
    // Reveal the player's row without scrolling the surrounding portfolio.
    const row = list.querySelector("tbody tr[aria-current]");
    if (row instanceof HTMLElement) list.scrollTop = row.offsetTop - list.clientHeight / 2;
  }, [placement]);

  function flash(message: string) {
    window.clearTimeout(timer.current);
    setError(message);
    timer.current = window.setTimeout(() => setError(""), 1000);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!showEntry || saving) return;
    if (!validInitials(initials)) {
      flash(initials.length === 3 ? "Choose different initials." : "Enter three letters.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/wave", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(15_000),
        body: JSON.stringify({ initials, result: best }),
      });
      if (response.ok || response.status === 409) {
        const rows = await response.json();
        if (rows.duplicate) {
          flash("Run already logged.");
          return;
        }
        setEntries(board.replace(rows));
        if (response.status === 409) {
          flash(`${initials} has this HI or higher.`);
          return;
        }
        setLogged(true);
        onLogged({ ...best, loggedAs: initials });
      } else if (response.status === 429) {
        flash(retryMessage(response));
      } else if (response.status === 422) {
        flash("Could not verify run.");
      } else {
        flash("Try again.");
      }
    } catch {
      flash("Try again.");
    } finally {
      setSaving(false);
    }
  }

  let label = "Log high score";
  if (saving) label = "Saving...";
  if (logged) label = placement < 0 ? "Score logged" : `Score logged · Rank ${placement + 1}`;

  return (
    <dialog open ref={dialog} id="wave-leaderboard" aria-label="Leaderboard" className={`${styles.dialog} ${hud.type}`}>
      <form onSubmit={submit}>
        <div className={styles.scores} ref={scores} tabIndex={0} role="region" aria-label="Top ten scores">
          <table>
            <thead>
              <tr><th>Name</th><th>Score</th><th>Difficulty</th></tr>
            </thead>
            <tbody>
              {entries?.map((entry, index) => (
                <tr key={entry.initials} aria-current={index === placement || undefined}>
                  <td>{entry.initials}</td>
                  <td>{digits(entry.score)}</td>
                  <td>{entry.mode}</td>
                </tr>
              ))}
              {!entries?.length && (
                <tr><td colSpan={3} className={styles.empty}>
                  {entries ? "No scores yet" : error || "Loading scores..."}
                </td></tr>
              )}
            </tbody>
            {showEntry && (
              <tfoot>
                <tr>
                  <td>
                    <input
                      aria-label="Three initials"
                      aria-invalid={!!error}
                      value={initials}
                      onChange={(event) => setInitials(event.target.value.replace(/[^a-zA-Z]/g, "").toUpperCase())}
                      maxLength={3}
                      autoCapitalize="characters"
                      autoComplete="off"
                      spellCheck={false}
                      placeholder="___"
                      readOnly={saving}
                    />
                  </td>
                  <td>{digits(best.score)}</td>
                  <td>{best.mode}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        <button
          className={styles.submit}
          disabled={!showEntry || saving}
          title={!best ? "Finish a run to log your score." : undefined}
        >
          <span role="status">{entries && error ? error : label}</span>
        </button>
      </form>
    </dialog>
  );
}
