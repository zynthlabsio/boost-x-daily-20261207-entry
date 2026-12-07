// main.ts — offline checker for the boost-x-daily-20261207-2000 entry.
//
// Reads POSTS.json from the repository root, checks every listed address is
// a well-formed X status URL, prints a short deterministic summary, and
// copies POSTS.json into the output directory the harness hands it (the
// bot directory is a read-only mount and is never written to).
// Node 22, standard library only, no network access.
//
// Exit 0 when POSTS.json exists, parses, and holds a list of 0-4 valid
// post addresses. Exit 1 with a plain error message otherwise.

import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const POSTS_FILE = join(REPO_ROOT, "POSTS.json");
const MAX_POSTS = 4;

// An X status address, as the bounty reads it: x.com or twitter.com, with
// an optional www. / mobile. prefix, /<handle>/status/<digits> or
// /i/web/status/<digits>. A query string or fragment after the id is read
// past, so it is stripped before matching.
const STATUS_PATTERN =
  /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/(?:i\/web\/status\/\d+|[A-Za-z0-9_]+\/status\/\d+)$/;

interface CheckedPost {
  url: string;
  id: string;
  valid: boolean;
  reason: string;
}

function readPosts(): unknown {
  if (!existsSync(POSTS_FILE)) {
    throw new Error(`POSTS.json not found at ${POSTS_FILE}`);
  }
  const raw = readFileSync(POSTS_FILE, "utf8");
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("POSTS.json is not valid JSON");
  }
  return parsed;
}

function extractId(url: string): string | null {
  const clean = url.split(/[?#]/, 1)[0];
  if (!STATUS_PATTERN.test(clean)) return null;
  const match = clean.match(/\/status\/(\d+)$/);
  return match ? match[1] : null;
}

function checkPosts(posts: unknown): CheckedPost[] {
  if (!posts || typeof posts !== "object" || !Array.isArray((posts as { posts?: unknown }).posts)) {
    throw new Error('POSTS.json must be an object of the form {"posts": [...]}');
  }
  const list = (posts as { posts: unknown[] }).posts;
  if (list.length > MAX_POSTS) {
    throw new Error(`POSTS.json lists ${list.length} posts; at most ${MAX_POSTS} are allowed`);
  }
  const seen = new Set<string>();
  return list.map((entry) => {
    if (typeof entry !== "string") {
      throw new Error("every entry in POSTS.json posts must be a string URL");
    }
    const id = extractId(entry);
    const duplicate = id !== null && seen.has(id);
    if (id !== null) seen.add(id);
    const reason = id === null ? "not an X status URL" : duplicate ? "duplicate post id" : "";
    return { url: entry, id: id ?? "", valid: id !== null && !duplicate, reason };
  });
}

function copyPosts(): void {
  // Copy into the output directory only. The bot directory the harness
  // hands us (MAKEFUN_BOT_DIR) is the read-only mount of this repository:
  // writing into it fails, so it is never a copy target.
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outputDir, { recursive: true });
  const target = join(outputDir, "POSTS.json");
  copyFileSync(POSTS_FILE, target);
  // copyFileSync preserves the source mode; in the grader the source is
  // mode 0444, so make the copy plainly readable/writable as 0644.
  chmodSync(target, 0o644);
}

// Print one deterministic line per post plus a totals line, so two runs
// over the same POSTS.json print byte-identical output.
function printSummary(checked: CheckedPost[]): void {
  for (const post of checked) {
    if (post.valid) {
      console.log(`post ${post.id}: valid`);
    } else {
      console.log(`post ${post.url}: invalid (${post.reason})`);
    }
  }
  const validCount = checked.filter((post) => post.valid).length;
  console.log(`posts: ${checked.length} (${validCount} valid)`);
}

function main(): number {
  let checked: CheckedPost[];
  try {
    checked = checkPosts(readPosts());
  } catch (error) {
    console.error(`error: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  }
  if (checked.some((post) => !post.valid)) {
    console.error("error: POSTS.json holds an invalid or duplicated post address");
    return 1;
  }
  try {
    copyPosts();
  } catch (error) {
    console.error(`error: could not copy POSTS.json: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  }
  printSummary(checked);
  return 0;
}

process.exitCode = main();
