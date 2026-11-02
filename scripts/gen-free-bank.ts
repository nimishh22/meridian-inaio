/**
 * Generates src/content/free-bank.generated.json: the questions that ship in the browser bundle.
 * Free = every lesson knowledge-check question + the free case study used by the free short mock.
 * Everything else is premium and is served only by /api/bank after a tier check.
 * Run: npm run gen:bank   (a unit test fails if the file is stale)
 */
import { writeFileSync } from "node:fs";
import { buildFreeBank } from "../src/content/free-select";

const bank = buildFreeBank();
writeFileSync(new URL("../src/content/free-bank.generated.json", import.meta.url), JSON.stringify(bank, null, 1) + "\n");
console.log(`free bank: ${bank.questions.length} questions, ${bank.cases.length} cases`);
