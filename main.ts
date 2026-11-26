import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// The Painfully Honest Out-of-Office — make.fun bounty entry.
// One out-of-office auto-reply: painfully honest, still polite enough
// that a manager would let it stand. Single sentence, max 200 chars.
// Entry picked by glm-5.3-flash duel (judge-call.py, 2x position-swapped):
// [56] beat [54] 2-0 (margin 2+2); [54] beat [00] 2-0 (margin 2+2).
// 148 chars, 152 bytes, one sentence. See self-judge-verdicts/<slug>.jsonl.
const ENTRY = "I’m out until Monday, but I’ll realistically start replying Tuesday after I delete the 1,247 unread messages that piled up while I wrote this reply.";

const OUT_DIR = "/output";
const OUT_PATH = `${OUT_DIR}/entry.txt`;
const MAX_CHARS = 200;

function countChars(text: string): number {
  return [...text].length;
}

function byteLength(text: string): number {
  return new TextEncoder().encode(text).byteLength;
}

function validateEntry(text: string): string[] {
  const problems: string[] = [];
  if (countChars(text) < 1 || countChars(text) > MAX_CHARS) {
    problems.push(`entry must be 1 to ${MAX_CHARS} characters, got ${countChars(text)}`);
  }
  if (text.trim().length === 0) {
    problems.push("entry must not be only whitespace");
  }
  if (text !== text.trim()) {
    problems.push("entry must have no leading or trailing whitespace");
  }
  if (/[\r\n]/.test(text)) {
    problems.push("entry must be a single line with no line breaks");
  }
  if (/[\u0000-\u001f\u007f]/.test(text)) {
    problems.push("entry must not contain control characters");
  }
  if (!text.includes(".")) {
    problems.push("entry should read as one finished sentence");
  }
  return problems;
}

function selfTest(): void {
  // Round-trip: the entry must survive write + read-back byte-identical,
  // with no trailing newline and no leading/trailing whitespace.
  const problems = validateEntry(ENTRY);
  if (problems.length > 0) {
    throw new Error(`self-test failed: ${problems.join("; ")}`);
  }
  const probe = `${OUT_DIR}/.self-test-entry.txt`;
  writeFileSync(probe, ENTRY, "utf8");
  const back = readFileSync(probe, "utf8");
  if (back !== ENTRY) {
    throw new Error("self-test failed: round-trip mismatch");
  }
  if (back.endsWith("\n") || back !== back.trim()) {
    throw new Error("self-test failed: trailing newline or whitespace");
  }
  console.log(
    `self-test ok: ${countChars(ENTRY)} characters, ${byteLength(ENTRY)} bytes`,
  );
}

if (process.argv.includes("--self-test")) {
  selfTest();
  process.exit(0);
}

const problems = validateEntry(ENTRY);
if (problems.length > 0) {
  throw new Error(`invalid entry: ${problems.join("; ")}`);
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT_PATH, ENTRY, "utf8");

// Read back and require the file to be byte-identical to the entry.
const written = readFileSync(OUT_PATH, "utf8");
if (written !== ENTRY) {
  throw new Error("output file does not match the entry text");
}

console.log(
  `wrote ${OUT_PATH}: ${countChars(ENTRY)} characters, ${byteLength(ENTRY)} bytes`,
);
