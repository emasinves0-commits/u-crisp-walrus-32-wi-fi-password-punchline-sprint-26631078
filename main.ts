// Wi-Fi Password Punchline Sprint — writes one Wi-Fi password joke to entry.txt.
// The line was picked by a candidate funnel (multi-model generation,
// lexicographic scoring against the judge brief, then head-to-head duels
// with the house judge model in both orders). The winning angle: the
// router's password-history rule quietly turns it into the one witness
// who has watched your whole personality arc.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const JOKE =
  "The new password can't match my last five, so the router now knows my entire personality arc.";

// The gate accepts 1..140 UTF-8 characters; refuse anything outside it
// so a bad edit fails loudly here instead of silently at grading.
function assertGate(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > 140) {
    throw new Error(`joke is ${chars} chars, gate allows 1..140`);
  }
  if (text.trim().length === 0) {
    throw new Error("joke is only white space");
  }
  if (text.includes("\n")) {
    throw new Error("joke must be a single line");
  }
}

function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.length > 0) {
    mkdirSync(fromEnv, { recursive: true });
    return fromEnv;
  }
  return process.cwd();
}

function main(): void {
  assertGate(JOKE);
  const target = join(outputDir(), "entry.txt");
  writeFileSync(target, JOKE + "\n", { mode: 0o644 });
}

main();
