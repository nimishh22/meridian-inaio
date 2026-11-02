/**
 * Fails if any premium question text appears in the browser bundle (.next/static).
 * Run after `npm run build`: npm run check:bundle
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { QUESTIONS, CASES } from "../src/content/questions/index";
import { buildFreeBank } from "../src/content/free-select";

const free = buildFreeBank();
const freeIds = new Set(free.questions.map((q) => q.id));
const freeCases = new Set(free.cases.map((c) => c.id));
// Long, distinctive fragments only, skipping any that a free question legitimately shares.
const freeText = free.questions.map((q) => `${q.prompt}\n${q.explanation}`).join("\n");
const needles = [
  ...QUESTIONS.filter((q) => !freeIds.has(q.id)).flatMap((q) => [q.prompt, q.explanation]).filter((t) => t.length > 60).map((t) => t.slice(0, 60)),
  ...CASES.filter((c) => !freeCases.has(c.id)).map((c) => c.context.slice(0, 60)),
].filter((n) => !freeText.includes(n));

const files: string[] = [];
const walk = (d: string) => readdirSync(d).forEach((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : f.endsWith(".js") && files.push(join(d, f))));
walk(".next/static");
let leaks = 0;
for (const f of files) {
  const src = readFileSync(f, "utf8");
  for (const n of needles) if (src.includes(JSON.stringify(n).slice(1, -1)) || src.includes(n)) {
    leaks++;
    console.error(`LEAK ${f}: ${n.slice(0, 40)}…`);
  }
}
console.log(`checked ${files.length} client chunks against ${needles.length} premium fragments: ${leaks ? `${leaks} leak(s)` : "clean"}`);
process.exit(leaks ? 1 : 0);
