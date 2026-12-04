// One Emoji for Your Wallet Today — make.fun entry.
//
// The entry is exactly one emoji: a roll of toilet paper.
// Every trader knows the phrase: the wallet got WIPED. Balance wiped to
// zero, account wiped out, nothing left but the paper. It is the funniest,
// most painfully accurate one-emoji portrait of a wallet today — no words,
// no letters, no numbers, nothing but the wipe.
//
// The program writes that single emoji, and nothing else, to
// <OUTPUT_DIR>/entry.txt (default /output/entry.txt), then self-checks the
// competition gate before writing: the file must be UTF-8 text of 1 to 280
// characters, not only white space, and — per the judge brief — exactly one
// single emoji with no words, letters, numbers, punctuation, or second
// emoji. Any failure aborts before anything is written.
//
// Node 22 stdlib only. No network, no clock, no randomness, no environment
// secrets: the entry is a constant, so every run is byte-identical.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// U+1F9FB ROLL OF PAPER — "wiped". The wallet got wiped out.
const ENTRY = "🧻";

// The gate, from the competition's RULES.txt: UTF-8 text, 1 to 280
// characters, not only white space.
const MIN_CHARS = 1;
const MAX_CHARS = 280;

// One emoji, and nothing else: a single Unicode code point in the
// Extended_Pictographic set, with no combining marks, no variation
// selector, no zero-width joiner, and no surrounding whitespace.
const SINGLE_EMOJI = /^\p{Extended_Pictographic}$/u;

function selfCheck(entry: string): void {
  if ([...entry].length < MIN_CHARS || [...entry].length > MAX_CHARS) {
    throw new Error(
      `gate failed: entry is ${[...entry].length} characters, must be ${MIN_CHARS}-${MAX_CHARS}`,
    );
  }
  if (entry.trim().length === 0) {
    throw new Error("gate failed: entry is only white space");
  }
  // Exactly one grapheme cluster (Intl.Segmenter, stdlib) and exactly one
  // code point: rules out ZWJ sequences, keycap pairs, flag pairs, and any
  // trailing combining mark or variation selector smuggled in as "one emoji".
  const clusters = [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(entry)];
  if (clusters.length !== 1) {
    throw new Error(
      `gate failed: entry is ${clusters.length} grapheme clusters, must be exactly 1`,
    );
  }
  if ([...entry].length !== 1) {
    throw new Error(
      `gate failed: entry is ${[...entry].length} code points, must be exactly 1`,
    );
  }
  if (!SINGLE_EMOJI.test(entry)) {
    throw new Error(
      "gate failed: entry is not exactly one single emoji (one Extended_Pictographic code point, nothing else)",
    );
  }
}

function main(): void {
  selfCheck(ENTRY);
  const outDir = process.env.OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  // No trailing newline: the file holds exactly the one emoji, nothing else.
  writeFileSync(outPath, ENTRY, "utf8");
  // Read it back and re-check what actually landed on disk, so a write
  // that silently added bytes can never pass unnoticed.
  selfCheck(readFileSync(outPath, "utf8"));
}

main();
