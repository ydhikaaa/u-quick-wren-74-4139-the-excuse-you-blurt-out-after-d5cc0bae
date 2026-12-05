// The Excuse You Blurt Out After Wiping Production
// One line: the excuse a developer blurts the instant the production
// database is gone. Deterministic, built-ins only, no input, no network.
// Picks the strongest of four candidate lines by a small rubric, then
// writes the winner to entry.txt.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const CANDIDATES: string[] = [
  "I ran the migration in the wrong tab. Good news: production is now fully GDPR-compliant — there is no data left to leak.",
  "Oops, I dropped the production database. On the bright side, our data retention policy is now fully compliant.",
  "I typed DROP DATABASE in the wrong terminal. Good news: nobody can leak what no longer exists.",
  "The migration ran against prod instead of staging. Silver lining: our GDPR audit just got a lot shorter.",
];

// Rubric: length in the sweet spot, a concrete mistake, the word
// "production", a twist that reframes the loss as a win, and the
// blurted first-person opening of someone caught in the first second.
function score(line: string): number {
  let points = 0;
  const len = [...line].length;
  if (len >= 100 && len <= 130) points += 10;
  else if (len >= 131 && len <= 140) points += 8;
  else if (len >= 90 && len <= 99) points += 7;
  else if (len < 140) points += 5;
  if (/migration|DROP DATABASE|dropped the production/.test(line)) points += 3;
  if (/production|\bprod\b/.test(line)) points += 2;
  if (/GDPR|compliant|no data left|nobody can leak/.test(line)) points += 3;
  if (/^I /.test(line)) points += 2;
  return points;
}

const ranked = CANDIDATES.map((line) => ({ line, points: score(line) })).sort(
  (a, b) => b.points - a.points || [...a.line].length - [...b.line].length,
);
const LINE = ranked[0].line;

// Guard the gate: the entry must fit 1–140 UTF-8 chars, and the
// tournament table is logged so the pick is auditable, not magic.
const winnerLen = [...LINE].length;
if (winnerLen < 1 || winnerLen > 140) {
  throw new Error(`entry length ${winnerLen} outside the 1–140 gate`);
}
for (const entry of ranked) {
  console.error(`candidate ${entry.points} pts: ${entry.line}`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), LINE, "utf8");
