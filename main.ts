// One unforgettable word for your Wi-Fi speed right now, plus a brief note.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Dialupcore - my video call looks like security-camera footage.";
const MAX_CHARS = 140;
const MAX_NOTE_WORDS = 8;
const MAX_NOTE_CHARS = 100;

function fail(message: string): never {
  throw new Error(message);
}

function validate(line: string): void {
  if (line.length === 0) fail("line is empty");
  if (line.length > MAX_CHARS) fail(`line exceeds ${MAX_CHARS} characters`);
  if (line !== line.trim()) fail("line has leading or trailing whitespace");
  if (/[\r\n]/.test(line)) fail("line must be a single line");
  if (!/^[\x20-\x7e]+$/.test(line)) fail("line must be plain ASCII");
  if (/\s{2,}/.test(line)) fail("line contains doubled spaces");
  if (!line.endsWith(".")) fail("line must end with a period");
  if ((line.match(/\./g) ?? []).length !== 1) {
    fail("line must contain exactly one period");
  }

  const parts = line.split(" - ");
  if (parts.length !== 2) fail("line must be 'Word - note.'");
  const [word, note] = parts;
  if (!/^[A-Z][a-z]+$/.test(word)) fail("opening must be one capitalized word");
  if (note.length > MAX_NOTE_CHARS) fail("note is too long");

  if (word.length < 6 || word.length > 16) {
    fail("the one word must be long enough to stick, short enough to say");
  }
  if (/\b(slow|fast|bad|good|terrible|great)\b/i.test(line)) {
    fail("line must show the speed, not just grade it");
  }
  const noteWords = note.replace(/\.$/, "").split(" ").filter(Boolean);
  if (noteWords.length === 0 || noteWords.length > MAX_NOTE_WORDS) {
    fail(`note must be 1-${MAX_NOTE_WORDS} words`);
  }

  const words = line
    .toLowerCase()
    .replace(/[^a-z' -]/g, "")
    .split(/[\s-]+/)
    .filter(Boolean);
  if (new Set(words).size !== words.length) fail("line repeats a word");

  // Revision: the coined word must fuse a retro tech noun with a suffix.
  if (!/^(Dialup|Buffer|Pixel|Lag|Modem)[a-z]+$/.test(word)) {
    fail("the one word must coin from a retro-tech root");
  }
  if (!note.includes("-")) fail("note needs a hyphenated visual punch");
  if (line.indexOf("footage") < line.length / 2) {
    fail("the footage payoff must land in the back half");
  }

  // Required beats, in order: the word, the call, the grainy payoff.
  const beats = ["Dialupcore", "video call", "security-camera footage"];
  let cursor = -1;
  for (const beat of beats) {
    const at = line.indexOf(beat);
    if (at === -1) fail(`missing required beat: ${beat}`);
    if (at <= cursor) fail(`beat out of order: ${beat}`);
    cursor = at;
  }
}

function main(): void {
  validate(LINE);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "./out";
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, LINE + "\n", "utf8");
  const written = readFileSync(target, "utf8");
  if (written !== LINE + "\n") fail("entry.txt does not match the line");
  console.log(LINE);
}

main();
