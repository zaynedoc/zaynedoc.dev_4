import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import ts from "typescript";

// Bundle the portfolio's actual physics, painter and fonts into one offline file.
function compile(name) {
  const source = readFileSync(`app/components/wave/${name}.ts`, "utf8");
  return ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext },
  }).outputText;
}

function moduleUrl(source) {
  return "data:text/javascript;base64," + Buffer.from(source).toString("base64");
}

const course = moduleUrl(compile("course"));
const draw = moduleUrl(compile("draw").replace('"./course"', JSON.stringify(course)));
const html = readFileSync("scripts/wave-practice.html", "utf8")
  .replace("{{port}}", String(Number(process.argv[2]) || 3000))
  .replace("{{hud}}", readFileSync("app/components/wave/wave-hud.module.css", "utf8"))
  .replace("{{course}}", course)
  .replace("{{draw}}", draw)
  .replace("{{font}}", readFileSync("node_modules/@fontsource-variable/zalando-sans/files/zalando-sans-latin-standard-normal.woff2").toString("base64"))
  .replace("{{pixel}}", readFileSync("public/fonts/game.ttf").toString("base64"));

const output = resolve("out", "Wave-difficulty.html");
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, html);
console.log(output);
