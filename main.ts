// Longest Palindromic Substring — make.fun bounty
// "First to Pass: Longest Palindromic Substring"
// Entry program (main.ts, Node 22). The grader runs it once per test case
// with the case's lines in /input/<id>.in (the only file in /input) and
// takes the answers from /output/<id>.out. Standard input is closed and
// standard output is ignored, so this program reads the file and writes
// the file instead of using stdin/stdout.
// For each line it writes the length of that line's longest palindromic
// substring, as a decimal integer, one line per input line, in order.
// Uses Manacher's algorithm (O(n) per line) with plain index arithmetic —
// no sentinel characters, so lines holding ^, # or $ are handled exactly.
// Input is printable ASCII, so a character is one byte.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

function longestPalindromicSubstringLength(s: string): number {
  const a = Array.from(s);
  const n = a.length;
  if (n === 0) return 0;

  // d1[i]: radius of the longest odd-length palindrome centred at i.
  // Palindrome length = 2 * d1[i] - 1.
  const d1 = new Array<number>(n).fill(0);
  let l = 0;
  let r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (i - k >= 0 && i + k < n && a[i - k] === a[i + k]) k++;
    d1[i] = k;
    if (i + k - 1 > r) {
      l = i - k + 1;
      r = i + k - 1;
    }
  }

  // d2[i]: radius of the longest even-length palindrome centred between
  // i-1 and i. Palindrome length = 2 * d2[i].
  const d2 = new Array<number>(n).fill(0);
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (i - k - 1 >= 0 && i + k < n && a[i - k - 1] === a[i + k]) k++;
    d2[i] = k;
    if (i + k - 1 > r) {
      l = i - k;
      r = i + k - 1;
    }
  }

  let best = 1;
  for (let i = 0; i < n; i++) {
    if (2 * d1[i] - 1 > best) best = 2 * d1[i] - 1;
    if (2 * d2[i] > best) best = 2 * d2[i];
  }
  return best;
}

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const files = readdirSync(inputDir).filter((f) => f.endsWith('.in'));
if (files.length !== 1) {
  console.error(`expected exactly one .in file in ${inputDir}, found ${files.length}`);
  process.exit(1);
}
const id = basename(files[0], '.in');
const text = readFileSync(join(inputDir, files[0]), 'utf8');
const lines = text.split('\n');
// The file ends with LF, so the split leaves an empty piece after the
// last LF that is not a line; drop it. Empty lines inside the file are
// lines and keep their 0.
if (text.endsWith('\n')) lines.pop();
const out = lines.map((line) => String(longestPalindromicSubstringLength(line)));
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, `${id}.out`), out.join('\n') + (out.length ? '\n' : ''));
