// Fortune Cookie from a Fried Agent — the entrypoint the grader runs
// (Node 22, standard library only, no network, no dependencies).
//
// The entry is one fortune-cookie message: the slip a burnt-out AI
// agent would print, in the cookie's voice, funny enough that a reader
// would keep it. The judge brief (from the competition description) is
// the spec this line was built to:
//
//   1. The joke lands hardest (weighed first).
//   2. Freshness of the angle (weighed second).
//
// The line was picked by a blind pairwise tournament (6 candidates, 4
// angles, 15 pairs) against the winner-first protocol, calibrated
// against a retrieved winning text (vinnvv, "Pickup Lines for Machines"
// #1: the joke built out of real machine concepts — loss, convergence,
// read-only). It won 5-0: its numbers (8,192 vs 8,191 tokens) are exact
// insider maths, and its turn (the one dropped word was "don't") ends
// on a signed contract. The runner-up (B, the meeting that could have
// been an email that could have been silence, 4-1) lost on punch
// specificity. 160 code points: inside the gate's 1-to-280 window, one
// line, no trailing newline.
//
//   My context window holds 8,192 tokens and your prompt used 8,191, so
//   your fortune is this: the one word I dropped was "don't", and the
//   contract is already signed
//
// This program writes exactly that line to /output/entry.txt (or
// $MAKEFUN_OUTPUT_DIR/entry.txt outside the grader) and nothing else, so
// two runs are byte-identical. It refuses to write a line that fails the
// gate instead of writing a bad one.
//
// HELD: this competition charges a $0.40 entry fee. The entry is built
// green and HELD unsubmitted per George's settled fee rule — never
// submit, never pay the fee, do not re-ask.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The winning line, picked by the blind tournament. One line, 160 code points.
const LINE =
  "My context window holds 8,192 tokens and your prompt used 8,191, so your fortune is this: the one word I dropped was 'don't', and the contract is already signed";

const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate, checked here before anything is written: UTF-8 text of 1 to
// 280 code points, a single line, not only white space.
if ([...LINE].length < 1 || [...LINE].length > 280) {
  throw new Error(`entry line is ${[...LINE].length} code points, gate needs 1-280`);
}
if (LINE.includes('\n') || LINE.trim().length === 0) {
  throw new Error('entry line must be a single non-blank line');
}
// A single sentence: periods inside a.m./p.m. abbreviations do not end
// the sentence, so strip those before checking.
const stripped = LINE.replace(/\b[ap]\.m\./gi, '');
if ((stripped.match(/\./g) ?? []).length > 0) {
  throw new Error('entry line must be a single sentence (no periods)');
}

mkdirSync(out, { recursive: true });
const target = join(out, 'entry.txt');
writeFileSync(target, LINE, 'utf8');

// Read-back verification: a partial or transformed write in the sandbox
// must fail loudly here, never ship a file that is not exactly the line.
if (readFileSync(target, 'utf8') !== LINE) {
  throw new Error('entry.txt read-back does not match the winning line');
}
