import { describe, expect, it } from "vitest";
import FREE from "@/content/free-bank.generated.json";
import { buildFreeBank } from "@/content/free-select";
import { LESSONS } from "@/content/lessons";
import { QUESTIONS } from "@/content/questions";

describe("free bank split", () => {
  it("generated free bank is up to date (run npm run gen:bank)", () => {
    expect(JSON.parse(JSON.stringify(buildFreeBank()))).toEqual(FREE);
  });
  it("contains every lesson check question and excludes premium items", () => {
    const ids = new Set(FREE.questions.map((q) => q.id));
    LESSONS.flatMap((l) => l.check).forEach((id) => expect(ids.has(id)).toBe(true));
    expect(ids.size).toBeLessThan(QUESTIONS.length);
    expect(QUESTIONS.length - ids.size).toBeGreaterThan(80);
  });
});
