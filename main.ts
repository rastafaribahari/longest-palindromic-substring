import * as fs from "node:fs";
import * as path from "node:path";

// Longest palindromic substring length per input line.
//
// I/O contract (make.fun): the grader puts one test case in
// /input/<id>.in (or MAKEFUN_INPUT_DIR) and reads answers from
// /output/<id>.out (or MAKEFUN_OUTPUT_DIR). One integer per input
// line, in order. An empty line's answer is 0. The file ends with a
// line feed, so the empty piece after the last LF is not a line.
//
// Algorithm: Manacher's algorithm, linear time. The line is viewed as
// a virtual string of length 2n+1 whose odd positions hold the line's
// characters and whose even positions hold the gaps between them.
// Matching is decided by pure index arithmetic: a gap matches only a
// gap, a character matches only the same character. No sentinel
// characters are used at all, so lines may contain ^, # and $ freely.

function longestPalindromicSubstringLength(s: string): number {
  const n = s.length;
  if (n === 0) return 0;

  // d[i] = radius, in virtual positions, of the palindrome centred at
  // virtual position i. The longest palindromic substring length is
  // the largest radius.
  const m = 2 * n + 1;
  const d = new Int32Array(m);
  let center = 0;
  let right = 0;
  let best = 1;

  // Expanding around centre i compares the two virtual positions
  // a = i - d[i] - 1 and b = i + d[i] + 1. They are always the same
  // parity (b - a = 2*d[i] + 2 is even), so they match whenever both
  // are gaps (even), and when both are characters (odd) they match
  // exactly when the line's characters are equal. The comparison is
  // inlined here instead of a helper call: the old per-comparison
  // closure ran on every expansion step of every centre, and on the
  // longest lines that is the hot path.

  for (let i = 0; i < m; i++) {
    const mirror = 2 * center - i;
    if (i < right) {
      d[i] = Math.min(right - i, d[mirror]);
    }
    while (i - d[i] - 1 >= 0 && i + d[i] + 1 < m) {
      const a = i - d[i] - 1;
      const b = i + d[i] + 1;
      if ((a & 1) === 1 && s[(a - 1) >> 1] !== s[(b - 1) >> 1]) break;
      d[i]++;
    }
    if (i + d[i] > right) {
      center = i;
      right = i + d[i];
    }
    if (d[i] > best) best = d[i];
  }
  return best;
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

  const entries = fs
    .readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort();
  if (entries.length === 0) {
    throw new Error(`no .in file found in ${inputDir}`);
  }
  const inName = entries[0];
  const id = inName.slice(0, -".in".length);
  const text = fs.readFileSync(path.join(inputDir, inName), "utf8");

  // Split at LF. The piece after the final LF is not a line.
  const lines: string[] =
    text === "" ? [] : text.split("\n");
  if (text.endsWith("\n")) lines.pop();

  const answers = lines.map((line) =>
    String(longestPalindromicSubstringLength(line)),
  );

  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(
    path.join(outputDir, `${id}.out`),
    answers.length === 0 ? "" : answers.join("\n") + "\n",
    "utf8",
  );
}

main();
