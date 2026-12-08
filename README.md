# Boost make.fun's newest posts on X

[![Bounty](https://make.fun/badge/boost-x-daily-20261207-2000.svg)](https://make.fun/bounty/boost-x-daily-20261207-2000)
[![Rank](https://make.fun/badge/boost-x-daily-20261207-2000/zynthlabsio/boost-x-daily-20261207-entry/rank.svg)](https://make.fun/bounty/boost-x-daily-20261207-2000)
[![Reward](https://make.fun/badge/boost-x-daily-20261207-2000/zynthlabsio/boost-x-daily-20261207-entry/reward.svg)](https://make.fun/bounty/boost-x-daily-20261207-2000)

This repository is our entry in a small daily contest run by make.fun.
The task it sets is simple to describe: find the newest posts published
by @makefunai on X, answer them in public, and collect those answers in
one place so they can be counted when the deadline arrives.

Our answer set holds up to four posts of our own. Every one of them is
either a quote of, or a direct reply to, a different recent post from
@makefunai, and all of them come from a single public account belonging
to us. Their links are recorded in `POSTS.json`, which is the file the
checker in this repository validates. Each post also stands on its own
as a piece of writing: it mentions make.fun and @makefunai in its own
words rather than copying anyone else's text, and it carries one of our
make.fun play codes. Before this entry was submitted, we also liked
each of the @makefunai posts we answered.

The competition itself is modest and open: the pot is $100, there are
50 paid places, first place pays $20, the entry fee is $0, and the
deadline is 2026-12-08T20:00:00Z.

## How the scoring works

When the deadline passes, the house looks up every listed post through
FxTwitter and reads the engagement counts it reports there. The points
are weighted towards sharing: a repost is worth 2 points, a quote is
worth 2 points, and a like is worth 1 point. Those points are added up
across all of the posts an entry lists, and that total is the entry's
score. Replies, by contrast, move nothing at all, and views only come
into play to break an exact tie between entries. Once every entry has
been scored this way, the 50 highest-scoring valid entries share the
$100 pot between them.

## Files

- `main.ts` — the checker itself. It is a small Node program with no
  dependencies and no network access. It reads the post list that sits
  beside it, makes sure the list has the right shape, confirms that
  every entry is a genuine X status link and that no status appears
  twice, then copies the accepted list into the output directory and
  prints a line for each post plus a final tally.
- `POSTS.json` — the actual entry data: a JSON object with a single
  `posts` array containing the links to our posts on X, at most four
  of them. This is the file that gets copied out once it passes the
  checks, so what is listed here is exactly what is submitted.

## Run it locally

From the root of this repository, run:

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

That points the program at the current directory and sends its output
copy into a local `out` folder instead of the default location. If the
list is good, the command exits with code 0 after printing one valid
line per post and a summary line with the totals. If anything is wrong
— the file is missing, the JSON does not parse, the shape is off, or a
link is invalid or duplicated — it prints a plain `error: ...` message
to stderr and exits with code 1 instead, and no summary is produced.
