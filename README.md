# Fair enough

**https://eakbulut.github.io/fair-enough/**

Split belongings, rent or chores so nobody feels cheated. One HTML file, no account, no tracking, works offline.

- `index.html` is the whole app. Host it anywhere or just open it.
- `node build.mjs` rebuilds it from `page.html`, `core.js` (the math), `pie.js` (the pie, painted in code), `langs/*.json` and `fonts/`. `node test.mjs` checks that it is actually fair.
- **Fixing or adding a language:** edit `langs/xx.json` (copy `en.json` to start; for a new one, add its name to `NAMES` in `page.html`), then build and test. An AI wrote the translations and no native speaker has reviewed them yet. Corrections are the most useful thing you can contribute.

What it promises, given each person's own ratings:

- **Belongings and chores:** nobody prefers another share by more than one item (envy-freeness up to one item). For belongings it aims for the highest product of everyone's satisfaction (maximum Nash welfare), exactly for small lists and by search for long ones.
- **Rent:** nobody would swap rooms at the given prices, to the nearest unit of money. Among such prices, it picks the ones best for whoever gains least.

Research behind it: Caragiannis et al., *The Unreasonable Fairness of Maximum Nash Welfare* (2019); Gal, Mash, Procaccia and Zick, *Which Is the Fairest (Rent Division) of Them All?* (2017); and [spliddit.org](http://www.spliddit.org), which did this first.

Public domain. See `LICENSE`. The typeface is [Alegreya](https://github.com/huertatipografica/Alegreya), under the SIL Open Font License (`fonts/OFL.txt`).
