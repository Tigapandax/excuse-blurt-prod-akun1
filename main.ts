// excuse-blurt-prod — make.fun one-liner entry
// Slug: u-quick-wren-74-4139-the-excuse-you-blurt-out-after-d5cc0bae
// Gate: /output/entry.txt UTF-8, 1-140 chars, not only whitespace.
// Judge brief (in order): (1) a one-line excuse for deleting the production
// database; (2) comic surprise — the laugh turns where the reader could not
// see it coming; (3) sounds blurted out in the first second, real voice;
// (4) specific developer texture (migrations, backups, replicas, staging);
// (5) joke complete inside the line. Tiebreak: smaller bytes wins.
// Angles drafted:
//  A. Backup reversal — "good news" setup flips into restoring staging.
//  B. Replica denial — insisting the wiped box was "just the replica".
//  C. Migration blame — the WHERE clause the database "didn't read".
// Picked A: the good-news/bad-news frame is exactly how a panicked dev
// blurts, and the turn lands on the last words with backup + staging texture.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const GATE_MAX = 140;

const ENTRY =
  "Good news: backups work. Bad news: I just restored staging from March.";

function problems(s: string): string[] {
  const out: string[] = [];
  const chars = [...s];
  if (chars.length < 1) out.push("empty");
  if (chars.length > GATE_MAX) out.push(`over gate (${chars.length}/${GATE_MAX})`);
  if (s.trim().length === 0) out.push("only whitespace");
  if (s !== s.trim()) out.push("edge whitespace");
  if (s.includes("\n") || s.includes("\r")) out.push("not one line");
  if (/ {2,}/.test(s)) out.push("double space");
  if (/[\u0000-\u001F\u007F]/.test(s)) out.push("control characters");
  if (!/[.!?]$/.test(s)) out.push("no ending punctuation");
  // Anchors: the excuse must carry developer texture, not a generic apology.
  if (!/\b(backup|backups|staging|replica|migration|prod|production|database)\b/i.test(s))
    out.push("no developer texture");
  if (!/\b(I|we)\b/.test(s)) out.push("not spoken by the developer");
  return out;
}

function selfTest(): void {
  const cases: Array<[string, string]> = [
    ["", "empty"],
    ["x".repeat(GATE_MAX + 1), "over gate"],
    ["two\nlines.", "not one line"],
    ["I am so sorry, this was my fault.", "no developer texture"],
    ["no ending punctuation", "no ending punctuation"],
    ["I dropped the prod table, the replica has it.", ""],
  ];
  for (const [sample, expect] of cases) {
    const got = problems(sample);
    if (expect === "" && got.length > 0) {
      console.error(`self-test failed: valid sample rejected (${got.join("; ")})`);
      process.exit(1);
    }
    if (expect !== "" && !got.some((p) => p.includes(expect))) {
      console.error(`self-test failed: sample missing "${expect}" (got ${got.join("; ")})`);
      process.exit(1);
    }
  }
}
selfTest();

const bad = problems(ENTRY);
if (bad.length > 0) {
  console.error(`entry rejected: ${bad.join("; ")}`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const entryPath = join(outDir, "entry.txt");
writeFileSync(entryPath, ENTRY, "utf8");
const back = readFileSync(entryPath, "utf8");
if (back !== ENTRY) {
  console.error("read-back mismatch");
  process.exit(1);
}
console.log(ENTRY);
console.log(`chars=${[...ENTRY].length} bytes=${Buffer.byteLength(ENTRY, "utf8")}`);
