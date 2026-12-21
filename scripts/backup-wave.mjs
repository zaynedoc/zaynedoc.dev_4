// Back up the linked project through the logged-in CLI. No service key or
// player network information is needed in the export.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const query = `
  select count(*) as total,
         coalesce(json_agg(s order by s.initials), '[]'::json) as scores
  from (select initials, score, mode, run_id from wave_private.wave_scores) s
`;
const output = execFileSync(process.execPath, [
  "node_modules/supabase/dist/supabase.js", "db", "query", "--remote", "--read-only", query,
], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024, stdio: ["ignore", "pipe", "inherit"] });
const [{ total, scores }] = JSON.parse(output).rows;
if (!Array.isArray(scores) || scores.length !== total) throw new Error("Incomplete Wave backup");

const values = scores.map(({ initials, score, mode, run_id: id }) => {
  if (typeof initials !== "string" || !/^[A-Z]{3}$/.test(initials) ||
      !Number.isSafeInteger(score) || score < 1 || score > 1_000_000 ||
      (mode !== "easy" && mode !== "hard") || typeof id !== "string" || !/^[a-f0-9]{64}$/.test(id)) {
    throw new Error("Unexpected Wave row. No backup written.");
  }
  return `('${initials}', ${score}, '${mode}', '${id}')`;
});

const timestamp = new Date().toISOString();
const insert = values.length
  ? `insert into wave_private.wave_scores (initials, score, mode, run_id) values\n${values.join(",\n")}\non conflict do nothing;\n`
  : "";
const directory = ".wave-backups";
const file = join(directory, `wave-${timestamp.replaceAll(":", "-")}.sql`);
mkdirSync(directory, { recursive: true, mode: 0o700 });
writeFileSync(file, `-- Wave backup ${timestamp} | ${total} scores\n${insert}`, { mode: 0o600, flag: "wx" });
console.log(`Saved ${total} scores to ${file}`);
