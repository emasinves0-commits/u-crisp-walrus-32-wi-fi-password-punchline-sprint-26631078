// Wi-Fi Password Punchline Sprint — entry writer.
//
// This program has exactly one job: emit a single one-line punchline
// to entry.txt inside the directory named by MAKEFUN_OUTPUT_DIR.
// When that variable is absent or blank, /output is used instead,
// which matches the sandbox convention for judged runs.
//
// The writing path is deliberately boring and portable. It relies
// only on node:fs synchronous helpers so the same source runs under
// Node's type-stripping mode and under Bun without any runtime
// specific file API, top-level await, or external dependency.
//
// A small validator stands in front of the write. The sprint gate
// accepts one visible line of 1 to 140 characters and rejects any
// embedded line break, so a malformed entry fails loudly here
// instead of quietly producing a file the judge would discard.

import { chmodSync, mkdirSync, writeFileSync } from "node:fs";

// The punchline itself. The joke turns on password-history rules:
// a router that forbids reusing the last five passwords holds a
// five-chapter record of whoever kept renaming it, and the history
// check then refuses the next chapter too.
const ENTRY: string =
  "My new password can't match my last five, so the router knows my entire personality arc — and just rejected the sequel.";

// Gate limits for a valid sprint entry, expressed once so the
// validator, the error messages, and future edits stay in sync.
const MIN_ENTRY_LENGTH: number = 1;
const MAX_ENTRY_LENGTH: number = 140;

// Fallback output location used when the environment does not
// nominate a directory of its own.
const DEFAULT_OUTPUT_DIR: string = "/output";

// File name expected by the runner inside the output directory.
const ENTRY_FILE_NAME: string = "entry.txt";

// Permission bits applied after writing: readable by everyone,
// writable only by the owner, never executable.
const ENTRY_FILE_MODE: number = 0o644;

// Validate a candidate entry against the sprint gate and return
// it unchanged when it passes. Length counts Unicode code points,
// surrounding whitespace is refused, and every control character
// (line breaks included) is rejected, so only one clean visible
// line can ever reach the write below.
function validateEntry(candidate: string): string {
  if (typeof candidate !== "string") {
    throw new Error("entry must be a string");
  }
  const length: number = [...candidate].length;
  if (length < MIN_ENTRY_LENGTH || length > MAX_ENTRY_LENGTH) {
    throw new Error("entry length " + length + " is outside 1-140");
  }
  if (candidate !== candidate.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
  for (const character of candidate) {
    const code: number = character.codePointAt(0) ?? 0;
    if (code < 0x20 || code === 0x7f) {
      throw new Error("entry must be one line without control characters");
    }
  }
  return candidate;
}

// Resolve where entry.txt belongs: a non-blank MAKEFUN_OUTPUT_DIR
// wins verbatim, anything else falls back to the default.
function resolveOutputDir(env: NodeJS.ProcessEnv): string {
  const nominated: string | undefined = env.MAKEFUN_OUTPUT_DIR;
  if (nominated !== undefined && nominated.trim().length > 0) {
    return nominated;
  }
  return DEFAULT_OUTPUT_DIR;
}

// Join a directory and a file name with exactly one separator,
// tolerating a trailing slash on the directory. Keeping this
// tiny join local avoids a second import for one operation.
function joinPath(directory: string, fileName: string): string {
  if (directory.endsWith("/")) {
    return directory + fileName;
  }
  return directory + "/" + fileName;
}

// Build the exact bytes for entry.txt: the validated line plus
// one terminating newline, encoded as UTF-8 by the write call.
function buildPayload(entry: string): string {
  return entry + "\n";
}

// Write the payload and then pin the file mode. The chmod runs
// after the write so the final permissions hold regardless of
// the umask the process happened to inherit.
function writeEntryFile(outputDir: string, payload: string): string {
  mkdirSync(outputDir, { recursive: true });
  const targetPath: string = joinPath(outputDir, ENTRY_FILE_NAME);
  writeFileSync(targetPath, payload, "utf8");
  chmodSync(targetPath, ENTRY_FILE_MODE);
  return targetPath;
}

// Program entry point: validate first, write second. Validation
// runs before any directory is created, so a rejected entry
// leaves no partial output behind for a later step to misread.
function main(): void {
  const entry: string = validateEntry(ENTRY);
  const outputDir: string = resolveOutputDir(process.env);
  const payload: string = buildPayload(entry);
  writeEntryFile(outputDir, payload);
}

main();
