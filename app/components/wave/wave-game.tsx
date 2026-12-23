"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { type GameMode, hardMode, HEIGHT, WaveRun } from "./course";
import { CRASH_MS, createPainter } from "./draw";
import { Leaderboard } from "./leaderboard";
import { digits, isResult, maxColumns, type Result } from "./scores";
import styles from "./wave-game.module.css";
import hud from "./wave-hud.module.css";

type Phase = "ready" | "playing" | "paused" | "crashing" | "over";
const actions = { ready: "start", paused: "resume", over: "retry" };
const bestKey = "zaynedoc.wave.best";
const resultKey = "zaynedoc.wave.result";
const expandedKey = "zaynedoc.wave.expanded";
let openedThisVisit = false;

// Carry the selected difficulty through a client-side Focus click. A direct
// visit to /wave still starts on Easy, with no query string or preference.
let focusMode: GameMode = "easy";

function loadResult(fallback: Result | null) {
  try {
    const saved = JSON.parse(localStorage.getItem(resultKey) ?? "null");
    if (isResult(saved) && (!fallback || saved.score >= fallback.score)) return saved;
  } catch {
    // Storage can be unavailable or contain an older format.
  }
  return fallback;
}

export function WaveGame({ focused = false }: { focused?: boolean }) {
  const game = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(focused);
  const surface = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLCanvasElement>(null);
  const score = useRef<HTMLSpanElement>(null);
  const best = useRef<HTMLSpanElement>(null);
  const record = useRef(0);
  const completed = useRef<Result | null>(null);
  const [board, setBoard] = useState<{ best: Result | null; trigger: HTMLButtonElement } | null>(null);
  const closeBoard = useCallback(() => setBoard(null), []);
  const [mode, setMode] = useState<GameMode>(() => focused ? focusMode : "easy");
  const [phase, setPhase] = useState<Phase>("ready");
  const [message, setMessage] = useState("");

  useLayoutEffect(() => {
    if (focused) return;
    try {
      openedThisVisit ||= sessionStorage.getItem(expandedKey) === "1";
    } catch {
      // Keep the in-memory preference when storage is unavailable.
    }
    if (openedThisVisit) setExpanded(true);
  }, [focused]);

  function remember(result: Result) {
    const previous = loadResult(completed.current);
    if (previous && (previous.score > result.score || (previous.score === result.score && !result.loggedAs))) return;
    completed.current = result;
    try {
      localStorage.setItem(resultKey, JSON.stringify(result));
    } catch {
      // The leaderboard can still use this visit's best run.
    }
  }

  useEffect(() => {
    const container = game.current!;
    const button = surface.current!;
    const canvas = field.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let seed = Math.floor(Math.random() * 2 ** 32);
    let run = new WaveRun(mode, seed);
    let inputs = "";
    let state: Phase = "ready";
    let frame = 0;
    let last = 0;
    let crashProgress = 0;
    let keyHeld = false;
    let pointer: number | null = null;
    let revealing = false;
    const paint = createPainter(ctx);

    try {
      record.current = Math.max(record.current, Number(localStorage.getItem(bestKey)) || 0);
    } catch {
      // Private browsing can restrict storage. Keep the best for this visit.
    }
    best.current!.textContent = digits(record.current);

    function draw() {
      paint(run, state !== "ready", crashProgress);
      score.current!.textContent = digits(run.score);
    }

    function resize() {
      if (!canvas.clientHeight) return;
      canvas.width = Math.round(canvas.clientWidth * HEIGHT / canvas.clientHeight);
      draw();
    }

    function animateCrash(now: number) {
      // The last simulation frame is the impact time. Freeze the course here.
      crashProgress = Math.min(1, (now - last) / CRASH_MS);
      paint(run, true, crashProgress);
      if (crashProgress < 1) {
        frame = requestAnimationFrame(animateCrash);
        return;
      }
      state = "over";
      setPhase("over");
      setMessage(`Game over. Score ${run.score}. Best ${record.current}. Press Space to retry.`);
    }

    function stop(reason: "paused" | "crashing") {
      if (state !== "playing") return;
      cancelAnimationFrame(frame);
      pointer = null;
      keyHeld = false;
      state = reason;
      setPhase(reason);
      if (run.score > record.current) {
        record.current = run.score;
        best.current!.textContent = digits(record.current);
        try {
          localStorage.setItem(bestKey, String(record.current));
        } catch {
          // The game works without persistent storage.
        }
      }
      if (reason === "crashing") {
        if (run.x <= maxColumns) remember({ mode, score: run.score, seed, inputs });
        frame = requestAnimationFrame(animateCrash);
      } else {
        setMessage(`Paused. Score ${run.score}. Best ${record.current}. Press Space to resume.`);
      }
      draw();
    }

    function tick(now: number) {
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.08));
      last = now;
      const previousX = run.x;
      const held = keyHeld || pointer !== null;
      const alive = run.advance(dt, held);
      if (run.x <= maxColumns) inputs += (held ? "1" : "0").repeat(run.x - previousX);
      if (!alive) {
        stop("crashing");
        return;
      }
      if (run.x !== previousX) draw();
      frame = requestAnimationFrame(tick);
    }

    function reveal() {
      openedThisVisit = true;
      try {
        sessionStorage.setItem(expandedKey, "1");
      } catch {
        // Client-side navigation still remembers the open footer.
      }
      revealing = true;
      container.setAttribute("data-revealing", "");
      setExpanded(true);
      button.focus({ preventScroll: true });

      // Follow the growing footer without starting the simulation offscreen.
      function follow() {
        container.scrollIntoView({ block: "nearest", behavior: "instant" });
        if (container.hasAttribute("data-collapsed") || container.getAnimations().length) {
          frame = requestAnimationFrame(follow);
          return;
        }
        container.removeAttribute("data-revealing");
        revealing = false;
        if (document.activeElement === button && !document.hidden) play();
      }
      frame = requestAnimationFrame(follow);
    }

    function play() {
      if (revealing || state === "playing" || state === "crashing") return;
      if (container.hasAttribute("data-collapsed")) {
        reveal();
        return;
      }
      if (state === "over") {
        seed = Math.floor(Math.random() * 2 ** 32);
        run = new WaveRun(mode, seed);
        inputs = "";
        crashProgress = 0;
      }
      state = "playing";
      setPhase("playing");
      setMessage("");
      button.focus({ preventScroll: true });
      last = performance.now();
      draw();
      frame = requestAnimationFrame(tick);
    }

    function keyDown(event: KeyboardEvent) {
      if (button.inert) return;
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (event.key === "Escape") {
        stop("paused");
        return;
      }
      const focused = document.activeElement === button;
      if (event.code !== "Space" && !(focused && event.key === "Enter")) return;
      if (!focused && (document.activeElement !== document.body || document.querySelector("dialog[open]"))) return;
      const rect = container.hasAttribute("data-collapsed")
        ? container.getBoundingClientRect()
        : button.getBoundingClientRect();
      if (rect.top < 0 || rect.bottom > window.innerHeight) return;
      if (event.repeat && !focused) return;
      event.preventDefault();
      if (event.repeat || state === "crashing") return;
      keyHeld = true;
      play();
    }

    function keyUp(event: KeyboardEvent) {
      if (event.code === "Space" || event.key === "Enter") keyHeld = false;
    }

    function press(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0 || state === "crashing") return;
      pointer = event.pointerId;
      button.setPointerCapture(pointer);
      if (state !== "playing" && !container.hasAttribute("data-collapsed")) {
        button.scrollIntoView({ block: "nearest" });
      }
      play();
    }

    function release(event: PointerEvent) {
      if (event.pointerId === pointer) pointer = null;
    }

    function pause() {
      stop("paused");
    }

    function click(event: MouseEvent) {
      // Support assistive technology that activates a button without a pointer.
      if (event.detail === 0) play();
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.95) pause();
    }, { threshold: 0.95 });
    visibility.observe(button);

    const controller = new AbortController();
    const options = { signal: controller.signal };
    window.addEventListener("keydown", keyDown, options);
    window.addEventListener("keyup", keyUp, options);
    window.addEventListener("blur", pause, options);
    document.addEventListener("visibilitychange", pause, options);
    button.addEventListener("blur", pause, options);
    button.addEventListener("pointerdown", press, options);
    button.addEventListener("pointerup", release, options);
    button.addEventListener("lostpointercapture", release, options);
    button.addEventListener("pointercancel", pause, options);
    // A touch released after scrolling must not click the link now under it.
    button.addEventListener("touchend", (event) => event.preventDefault(), { ...options, passive: false });
    button.addEventListener("click", click, options);

    return () => {
      controller.abort();
      resizeObserver.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(frame);
      container.removeAttribute("data-revealing");
    };
  }, [mode]);

  const playing = phase === "playing";
  const crashing = phase === "crashing";

  function chooseMode(next: GameMode) {
    if (playing || crashing) return;
    surface.current?.focus({ preventScroll: true });
    if (mode === next) return;
    setMode(next);
    setPhase("ready");
    setMessage(next === "hard" ? `Hard mode. Score multiplier ${hardMode.multiplier}.` : "Easy mode.");
  }

  return (
    <div id="wave" ref={game} className={styles.game} data-collapsed={!expanded || undefined}>
      <div className={styles.content}>
        <div className={styles.playfield}>
          <button
            type="button"
            ref={surface}
            inert={!!board}
            className={styles.surface}
            data-phase={phase}
            aria-expanded={focused ? undefined : expanded}
            aria-disabled={crashing}
            aria-label={playing ? "Fly the wave" : crashing ? "Game over" : `${actions[phase]} wave game`}
            aria-describedby="wave-instructions"
            aria-keyshortcuts="Space Escape"
          >
            <span className={hud.row} aria-hidden="true">
              <span className={hud.score} ref={score}>00000</span>
              {playing ? (
                <span>
                  <span className={hud.longHint}>Hold to rise · Release to dive</span>
                  <span className={hud.shortHint}>
                    <span className={hud.rise}>Hold</span> · <span className={hud.dive}>Release</span>
                  </span>
                </span>
              ) : crashing ? (
                <span>Game over</span>
              ) : (
                <span className={styles.prompt}>
                  <span className={hud.key}>[click]</span>
                  <span className={hud.tap}>[tap]</span> to {actions[phase]}
                </span>
              )}
              <span className={hud.best}>HI <span ref={best}>00000</span></span>
            </span>
            <canvas ref={field} height={HEIGHT} aria-hidden="true" />
          </button>
          {board && <Leaderboard {...board} onLogged={remember} onDismiss={closeBoard} />}
        </div>
        <div className={styles.controls} inert={!expanded}>
          <div className={hud.modes} role="group" aria-label="Game difficulty">
            <button
              type="button"
              aria-pressed={mode === "easy"}
              disabled={playing || crashing}
              onClick={() => chooseMode("easy")}
            >
              Easy
            </button>
            <button
              type="button"
              aria-pressed={mode === "hard"}
              disabled={playing || crashing}
              onClick={() => chooseMode("hard")}
            >
              Hard {hardMode.multiplier}x
            </button>
          </div>
          <span className={styles.divider} aria-hidden="true" />
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={!!board}
            aria-controls={board ? "wave-leaderboard" : undefined}
            onClick={(event) => {
              surface.current?.blur();
              setBoard(board ? null : { best: loadResult(completed.current), trigger: event.currentTarget });
            }}
          >
            Leaderboard
          </button>
          {!focused && (
            <Link href="/wave" rel="nofollow" onNavigate={() => { focusMode = mode; }}>
              Focus
            </Link>
          )}
        </div>
      </div>
      <span className="sr-only" id="wave-instructions">
        Hold Space or press and hold to rise. Release to dive. Avoid the walls.
        Portals switch between 45-degree flight and a steeper two-to-one path. Press Escape to pause.
        Changing difficulty resets the run.
      </span>
      <span role="status" className="sr-only">{message}</span>
    </div>
  );
}
