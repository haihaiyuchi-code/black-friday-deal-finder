# DealHound — build report

Black Friday deal finder for the make.fun bounty
`black-friday-deal-finder-01` (Build the best real Black Friday deal finder).
Built Nov 28, 2026, in one session, for entry as @stewie6888.

## What it is

DealHound — a real Black Friday and Cyber Monday deal finder, in English,
fully offline (zero network requests, no tracking, no accounts, no build
step). Every deal was found and checked by the agent in this session from
the store it names or from a deals source that names that store, on
Nov 28, 2026 (18:06–18:15 UTC). Each deal card shows its price, usual
price, the time it was checked, the source, and an honest verdict.

## The deals — 33, from 4 stores

- **Stores:** Amazon, Best Buy, Walmart, Target.
- **Categories:** Audio 5, TVs 9, Computing 8, Gaming 3, Home 4, Toys 2,
  Wearables 2.
- **Totals:** $10,402.96 in savings; deepest cut 68% (Hisense 98" QD5
  $799.99, was $2,499.99); 9 new lows.
- **Verdicts:** 9 NEW LOW, 20 STRONG PRICE, 4 ROUTINE SALE. A routine sale
  is labelled as one — no inflated "was" prices, no invented deals.
- **Sources (named on each card):** The Shortcut Black Friday deals
  (prices checked Fri Nov 27), 9to5Mac, MacRumors, The Gadgeteer, Flash
  Deal Feed Target Black Friday deals (prices checked Nov 25, updated
  Nov 28 08:41 UTC), Benzinga via TradingView, PC Guide, CNN.
- **Store links** go to the store's own search for that product, so the
  buyer lands on the live listing.
- **Sale dates:** Black Friday Nov 27; most sales run to Sun Nov 29;
  Amazon to Cyber Monday Nov 30; Walmart Cyber Monday sale to Dec 2.
  The site's countdown ends Mon Nov 30, 11:59 PM US Eastern.
- The starter kit's 8 example deals were **not** reused — every deal here
  was found and checked in this session.

## Features

- Home: hero with Cyber Monday countdown and live stats (33 deals,
  4 stores, −68% deepest cut, $10,402.96 total savings, 9 new lows);
  search; category / store / discount chips; sort by Deal Score,
  biggest % off, biggest $ saving, or lowest price.
- Deal pages: price, usual price, dollars saved, verdict, evidence
  ("Is it really a deal?"), checked time, source, sale end, same
  product at other stores (AirPods Pro 3: Amazon/Best Buy/Walmart $149,
  Target $149.99), similar deals in the category.
- Compare: any two deals side by side, better price / discount /
  saving / score marked, plus a verdict line naming the winner.
  Shareable links work: `#/compare?a=airpods-pro-3&b=sony-xm5`.
- Saved deals: star any deal; the shortlist page totals its savings.
  Saved in localStorage only.
- "How we check" page: the checking method, what each verdict means,
  the Deal Score formula, and what the site does not do.
- Deal Score = 50 + half the discount percentage + verdict bonus
  (18 new low, 8 strong price), capped at 99 — computed from the two
  prices and the verdict on the card, so it always agrees with them.

## Files

```
app/index.html   1,179 bytes
app/style.css   10,113 bytes
app/data.js     19,611 bytes   (33 deals + score/verdict helpers)
app/views.js    15,056 bytes
app/main.js      5,500 bytes   (hash router, toolbar, saved, countdown)
main.ts          (dossier builder, Node 22 stdlib only)
serve.ts         (dev server, `node serve.ts` → http://localhost:8080)
shots.json       (4 screenshot specs)
vendor/makefun-frontend.ts   (from the kit, byte-identical)
LICENSE          MIT
README.md
.makefun/owner.json   {"wallet": "USDco7zkyjmLqnpK6UtNoHXN6dUsFw6UwXdqUMCTaGV"}
screenshots/      4 real JPEGs (see below)
```

First load: 5 files, 51,459 bytes raw, **15,100 bytes gzip-9**.
No images, no web fonts, no external requests of any kind.

## Verification (real Chromium, headless shell 1255, Nov 28 18:15 UTC)

29 checks, all passing (`/tmp/bf-test/test.js`):

- Home renders 33 cards; hero stats correct; countdown ticking;
  no page errors.
- Search "AirPods" → 1 card; category TVs → 9; TVs + Best Buy → 5;
  TVs + Best Buy + 50%+ → 3; reload restores 33.
- Sort by lowest price puts AirTag 2 ($18) first.
- Save: badge shows 1; saved page shows 1 card totalling $100 saved.
- Compare: 2 columns, 4 winner marks, verdict line names Sony XM5
  (97 vs 88).
- Detail: AirPods Pro 3, also-at table (header + own + 3 stores),
  3 similar deals, save line $100.
- "How we check" page renders; bad deal id shows an empty state.
- **No horizontal overflow** on desktop 1280px, phone 390px home,
  phone detail, or phone compare.
- No page errors overall.

Screenshots (real, from the same run, fresh browser context,
default Best-score sort, nothing saved):

- `1-deals.jpg` — home, desktop 1280×1050 (cover)
- `2-deal.jpg` — AirPods Pro 3 detail, desktop 1280×800
- `3-compare.jpg` — AirPods Pro 3 vs Sony XM5, desktop 1280×800
- `4-deals-phone.jpg` — home, phone 390×844

## Dossier

`main.ts` run twice with `MAKEFUN_OUTPUT_DIR=/tmp/bf-out1|2`:
outputs byte-identical. Dossier 555,345 bytes, schema
`makefun/dossier/v1`, cover image 0, 4 images, first load 5 files /
15,100 bytes gzip.

## Kit check (no transcripts yet)

`node cli/makefun.mjs check --worktree --kit …/black-friday-deal-finder-01-kit`
Nov 28 18:16 UTC: **4 passed, 1 failed, 15 skipped, 5 at submission.**

- pass: competition_open (open until 2026-11-29T00:42:00Z),
  snapshot (16 files, 524,926 bytes), license_osi (MIT),
  entrypoint (main.ts, node22).
- fail (expected): transcripts_present — no bundle yet; the main
  agent bundles transcripts at submission time.
- at submission: repo_public, repo_owner (owner.json names the
  @stewie6888 wallet), repo_created_after_open, commit_in_repo,
  duplicate_snapshot.

## Review against the judging order

1. **Screenshots show a working site** — cover shows hero, countdown,
   filters and three real deal cards with prices, verdicts and scores;
   detail and compare shots show the same deal data, not a mock.
2. **Deals are real and checkable** — every card names its store,
   check time and source; the Method page explains the verdicts and
   the score; store links go to the store's own search.
3. **Useful for a shopper** — search, filters, sorting, cross-store
   comparison, a saved shortlist, and an honest verdict that calls
   routine sales routine.
4. **Easy to use** — one toolbar, hash routes, works on a 390px phone
   with no sideways scroll.
5. **Original look** — midnight-sale theme (near-black, amber prices,
   green new-low pills), original copy throughout; no copied branding,
   text or images from any store or deals site.
6. **Fast and small** — 15,100 bytes gzip first load, 5 files, no
   network requests.

One fix made during review: the first cover screenshot was taken
after the test run had left the sort on "lowest price" and one deal
saved; all four screenshots were re-shot in a fresh browser context
with the default Best-score order and nothing saved.
