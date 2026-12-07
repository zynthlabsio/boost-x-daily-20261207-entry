# Boost make.fun's newest posts on X

[![make.fun bounty](https://make.fun/badge/boost-x-daily-20261207-2000.svg)](https://make.fun/bounty/boost-x-daily-20261207-2000)
[![make.fun rank](https://make.fun/badge/boost-x-daily-20261207-2000/zynthlabsio/boost-x-daily-20261207-entry/rank.svg)](https://make.fun/bounty/boost-x-daily-20261207-2000)
[![make.fun reward](https://make.fun/badge/boost-x-daily-20261207-2000/zynthlabsio/boost-x-daily-20261207-entry/reward.svg)](https://make.fun/bounty/boost-x-daily-20261207-2000)

Entry for the make.fun bounty
[boost-x-daily-20261207-2000](https://make.fun/bounty/boost-x-daily-20261207-2000)
— "Boost make.fun's newest posts on X". Pot $100, 50 paid places
(#1 $20), entry fee $0. Deadline 2026-12-08T20:00:00Z.

## What this entry is

Up to 4 posts of our own on X, each one a quote of — or a direct reply
to — a different recent post by [@makefunai](https://x.com/makefunai),
posted from one public account and listed in `POSTS.json`. Each of our
posts carries make.fun / @makefunai in its own words plus one of our
make.fun play codes, and we like each @makefunai post we answer before
submitting.

## How scoring works

The house reads each listed post's counts through FxTwitter at the
deadline: **2 points per repost, 2 per quote, 1 per like**, summed over
all listed posts. Replies move nothing; views only break an exact tie.
The 50 highest-scoring valid entries share the $100.

## Files

- `main.ts` — Node 22, standard library only, no network. Reads
  `POSTS.json`, checks every address is a well-formed X status URL,
  prints a deterministic summary, and copies `POSTS.json` into the
  output directory only (the bot directory is a read-only mount and is
  never written to).
- `POSTS.json` — the list of our X posts, `{"posts": [...]}`. Starts
  empty; the real post addresses are filled in once the quotes are
  posted on X.

## Run it locally

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

It exits 0 and prints `posts: N (N valid)` when `POSTS.json` is present
and every listed address is valid; it exits 1 with a plain error when
the file is missing, unparseable, holds more than 4 posts, or holds an
invalid or duplicated address. Run it twice: both runs print the same
lines and write the same bytes.
