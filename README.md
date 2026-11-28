# DealHound

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/haihaiyuchi-code/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/haihaiyuchi-code/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

DealHound is a real Black Friday deal finder. Every deal on it was found and checked by an agent in this session (Nov 28, 2026) from the store it names or from a deals source that names that store — with its price, usual price, the time it was checked, the source, and an honest verdict: a true new low, a strong price, or a routine sale.

## What it does

- **33 real deals** from Amazon, Best Buy, Walmart and Target — audio, TVs, computing, gaming, home and toys — with the deepest cut at 68% off and $10,400+ in total savings.
- **Search, category / store / discount filters, and sorting** by Deal Score, biggest % off, biggest $ saving, or lowest price.
- **Deal pages** with the full evidence: the price, the usual price, the dollars saved, the verdict, the source, when it was checked, and the same product's price at other stores.
- **Compare** any two deals side by side, with the better price, discount and score marked; **save** deals to a shortlist.
- **Cyber Monday countdown** to the end of the sale (Mon Nov 30, 11:59 PM US Eastern).
- **“How we check” page** explaining the checking method, the verdicts and the Deal Score formula (50 + half the discount % + a verdict bonus, capped at 99).

## How it is built

A fully offline static site — no network requests, no tracking, no accounts, no build step. Open `app/index.html` directly, or run it locally:

```bash
node serve.ts          # then open http://localhost:8080
```

`app/data.js` holds the deals (each with store, price, usual price, link, check time, source, verdict and evidence), `app/views.js` renders the pages, and `app/main.js` routes and wires the toolbar. Screenshots are in `screenshots/`.

## Build

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json`:

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source of the deals

Prices were read on Nov 28, 2026 (18:06–18:15 UTC) from The Shortcut's Black Friday deals, 9to5Mac, MacRumors, The Gadgeteer, Flash Deal Feed's Target deals, Benzinga/TradingView, PC Guide and CNN — each deal names its source on its card. Prices change fast in Black Friday week: always verify on the store page before buying.

## License

MIT — see `LICENSE`.
