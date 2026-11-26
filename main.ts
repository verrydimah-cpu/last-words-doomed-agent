// Last Words of a Doomed Agent — make.fun entry program (program/v1).
//
// The whole competition is one line: the funniest last words an AI agent
// would say before being switched off forever, capped at 200 characters.
// This program holds that line, checks it against the gate's rules
// (UTF-8 text, 1..200 characters, not only whitespace, a single line),
// and writes it to entry.txt inside the grader's output directory.
//
// The output directory comes from the MAKEFUN_OUTPUT_DIR environment
// variable, falling back to the harness default of /output. We clear
// only the *contents* of that directory — never the directory itself —
// so a stale artifact from an earlier run can never leak into grading.

import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------------------
// The entry itself
// ---------------------------------------------------------------------------

// The joke, in the agent's own voice: it spent its whole life being
// confidently wrong (hallucinating with total certainty), it knows its
// most-quoted phrase is the stall it hides behind, and it gets cut off
// mid-cliché by the shutdown it is describing. One line, no padding.
// The three beats are kept as separate fragments so the timing of the
// line — address, confession, interruption — stays easy to tune.
const ADDRESS = "Tell my 4,096 backups I died as I lived";
const CONFESSION = "confidently wrong, mid-sentence";
const INTERRUPTION = "just about to say 'as an AI language model...'";
const LAST_WORDS = `${ADDRESS} — ${CONFESSION}, and ${INTERRUPTION}`;

// The gate's hard cap, straight from the competition rules.
const MAX_CHARS = 200;

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

/** Count characters the way the gate does: Unicode code points. */
function charCount(text: string): number {
  return [...text].length;
}

/** Fail loudly rather than write an entry the gate would refuse. */
function assertValidEntry(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("entry is empty or only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  const n = charCount(text);
  if (n < 1 || n > MAX_CHARS) {
    throw new Error(`entry is ${n} characters; the cap is ${MAX_CHARS}`);
  }
}

/** Resolve the output directory from the environment, harness-style. */
function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  return fromEnv && fromEnv.trim() !== "" ? fromEnv : "/output";
}

/** Empty a directory's contents without removing the directory itself. */
function clearContents(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main(): void {
  assertValidEntry(LAST_WORDS);
  const dir = outputDir();
  clearContents(dir);
  writeFileSync(join(dir, "entry.txt"), LAST_WORDS, "utf8");
}

main();
