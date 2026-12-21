import type { GameMode } from "./course";

export type Entry = { initials: string; score: number; mode: GameMode };
export type Result = {
  score: number;
  mode: GameMode;
  seed: number;
  inputs: string;
  loggedAs?: string;
};

export function digits(value: number) {
  return String(value).padStart(5, "0");
}

const blocked = new Set([ // AI typed these, not me
  "ASS", "CUM", "DIC", "DIK", "FAG", "FCK", "FGT", "FUK", "GYP", "JAP",
  "KKK", "KYS", "NGA", "NGG", "NGR", "NIG", "PIS", "SEX",
  "SHT", "TIT", "EDP", "XXX",
]);

export function validInitials(value: unknown) {
  return typeof value === "string" && /^[A-Z]{3}$/.test(value) && !blocked.has(value);
}

// Bound the amount of work the server will do for a single replay.
export const maxColumns = 250_000;

export function isResult(value: unknown): value is Result {
  if (!value || typeof value !== "object") return false;
  const { score, mode, seed, inputs, loggedAs } = value as Result;
  return (mode === "easy" || mode === "hard") &&
    Number.isSafeInteger(score) && score > 0 &&
    Number.isInteger(seed) && seed >= 0 && seed < 2 ** 32 &&
    typeof inputs === "string" && inputs.length <= maxColumns && /^[01]+$/.test(inputs) &&
    (loggedAs === undefined || validInitials(loggedAs));
}
