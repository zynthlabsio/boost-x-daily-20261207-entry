// Boost X daily checker, written for the make.fun entry in this folder.
//
// The idea is deliberately small and fully offline: a sibling file named
// POSTS.json lists a handful of our own posts on X, and this program is the
// gatekeeper for that list. It confirms the file is well formed, checks
// every entry against the shape of a genuine X status link, rejects
// repeats of the same status, and only then publishes a copy of the list
// into the output directory the runner points us at. A short line is
// printed for each accepted post, followed by a one-line tally, so a log
// reader can see at a glance what was accepted and how many there were.

import { copyFileSync, mkdirSync, chmodSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// A status link, once any query string or fragment has been cut away,
// has one of two shapes:
//   /some_handle/status/1234567890
//   /i/web/status/1234567890
// The host may be x.com or the older twitter.com, optionally carrying a
// www. or mobile. subdomain, and the scheme must be https. Handles are
// made of letters, digits and underscores. The capture groups hold the
// numeric status id from whichever of the two shapes matched.
const STATUS_LINK =
  /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/(?:[A-Za-z0-9_]+\/status\/(\d+)|i\/web\/status\/(\d+))$/;

// Pull the status id out of a raw entry, or explain why there is none.
// Query strings and fragments say nothing about which status a link
// points at, so they are removed before the pattern is applied.
function statusIdOf(raw: string): { id: string } | { reason: string } {
  const cutAt = raw.search(/[?#]/);
  const clean = cutAt === -1 ? raw : raw.slice(0, cutAt);
  const hit = STATUS_LINK.exec(clean);
  if (!hit) {
    return { reason: "not an https status link on x.com or twitter.com" };
  }
  return { id: hit[1] ?? hit[2] };
}

// The list lives right next to this script, wherever the script itself
// has been placed, so resolve it from our own module location rather
// than from whatever directory the caller happens to be standing in.
const here = dirname(fileURLToPath(import.meta.url));
const listPath = join(here, "POSTS.json");

// Load the raw text and turn it into parsed data. Both steps can fail —
// the file may simply not be there, and its contents may not be JSON —
// so each is wrapped and reported in the plain "error: ..." style the
// rest of the program uses for every failure.
function loadList(): unknown {
  let text: string;
  try {
    text = readFileSync(listPath, "utf8");
  } catch {
    throw new Error(`cannot read POSTS.json at ${listPath}`);
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("POSTS.json is not valid JSON");
  }
}

// Check the parsed value against the expected envelope: an object with
// a "posts" array holding no more than four entries, all of them
// strings. Anything else is rejected with a message naming the problem.
function entriesOf(data: unknown): string[] {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw new Error('POSTS.json must be an object like {"posts": [...]}');
  }
  const posts = (data as { posts?: unknown }).posts;
  if (!Array.isArray(posts)) {
    throw new Error('POSTS.json must carry a "posts" array');
  }
  if (posts.length > 4) {
    throw new Error(`POSTS.json lists ${posts.length} posts, more than the 4 allowed`);
  }
  for (const entry of posts) {
    if (typeof entry !== "string") {
      throw new Error("every entry in POSTS.json must be a string");
    }
  }
  return posts as string[];
}

// Walk the entries in order, printing one line for each. A good entry
// earns a "valid" line carrying its numeric id; a bad one earns an
// "invalid" line carrying the original text and the reason, and stops
// the run. Ids already seen are remembered, so a second link to the
// same status — even under a different handle or host spelling — counts
// as a duplicate and fails the same way.
function checkEntries(entries: string[]): number {
  const seen = new Set<string>();
  let valid = 0;
  for (const entry of entries) {
    const outcome = statusIdOf(entry);
    if ("reason" in outcome) {
      console.log(`post ${entry}: invalid (${outcome.reason})`);
      throw new Error(`invalid post ${entry}: ${outcome.reason}`);
    }
    if (seen.has(outcome.id)) {
      const reason = `duplicate status id ${outcome.id}`;
      console.log(`post ${entry}: invalid (${reason})`);
      throw new Error(`invalid post ${entry}: ${reason}`);
    }
    seen.add(outcome.id);
    valid += 1;
    console.log(`post ${outcome.id}: valid`);
  }
  return valid;
}

// Publish the accepted list. The destination folder comes from the
// MAKEFUN_OUTPUT_DIR environment variable and falls back to /output;
// it is created when missing. The source file may be marked read-only,
// and a plain copy would inherit that, so the copy is explicitly given
// mode 0644 afterwards to leave it readable and writable as expected.
function publishList(): void {
  const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const target = join(targetDir, "POSTS.json");
  try {
    mkdirSync(targetDir, { recursive: true });
    copyFileSync(listPath, target);
    chmodSync(target, 0o644);
  } catch {
    throw new Error(`could not copy POSTS.json into ${targetDir}`);
  }
}

// Main flow: load, shape-check, link-check, publish, tally. The tally
// line is printed only after the copy has succeeded, so seeing it means
// the whole run worked. Any thrown problem lands in the catch block,
// which reports it on stderr in the plain error style and exits 1;
// a clean run falls through to exit code 0.
function run(): number {
  try {
    const entries = entriesOf(loadList());
    const valid = checkEntries(entries);
    publishList();
    console.log(`posts: ${entries.length} (${valid} valid)`);
    return 0;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`error: ${message}`);
    return 1;
  }
}

process.exitCode = run();
