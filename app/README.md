# Stackyard

A prototype for startup founders. It shows every AI product a company pays for, how much each person uses it, a daily score out of 100 for each product, and what to keep, cut or buy.

## Ask and Savings plan

- **Ask:** type a question on the Agent page. With your own data this is off until you tick the opt-in box; the made-up sample company has it on. The app works out every figure first, removes people's names and the org name, and sends the question with those numbers to a small AI backend. An answer that states a dollar amount (or a number over 20) that is not in the data is thrown away, and the fixed-rule answer is shown instead. The same happens if the AI is unavailable or over its daily limit.
- **Savings plan:** tick the cuts, trims and buys you would make, see the yearly savings, and copy the plan.

What it does not do:

- It does not track anyone's computer. Usage comes from a CSV you import, or from generated sample data that is labeled on every page.
- It does not let an AI model decide anything. Scores, verdicts and the savings plan come from fixed rules, listed on the Agent page.
- It does not send or charge anything. Purchase requests are simulated and saved in the browser.

All companies and products in it are made up.

## Run it

Needs Node 22 or newer.

```
npm install
npm run dev       # local development
npm test          # tests for scoring, CSV import, rules and commands
npm run build     # type-check and build to dist/
npm run preview   # serve dist/ locally
```

## Host it on GitHub Pages

Copy the contents of `dist/` into any folder of the site, for example `demos/stackyard/`. Paths are relative and routes use the URL hash, so no other setup is needed. Opening `dist/index.html` by double-clicking does not work in most browsers, because they block scripts loaded from local files.

## Data

Everything is saved in `localStorage` under `stackyard:v1`. "Reset everything" in the menu removes it.

CSV columns are `person`, `tool`, `date`, and `minutes` or `sessions`. Dates are `YYYY-MM-DD`. Dates with slashes also work, and the import asks which way round they are.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/lib/score.ts` | The score formula and its constants (`FORMULA`) |
| `src/lib/rules.ts` | Keep, trim, cut and buy rules and their thresholds (`RULES`), and fit checks |
| `src/lib/commands.ts` | Agent commands |
| `src/lib/csv.ts` | CSV reading, checks and template |
| `src/lib/catalog.ts` | The made-up product catalog |
| `src/lib/sample.ts` | The sample org and the usage generator |
| `src/lib/storage.ts` | Saving and loading |
| `src/pages/` | One file for each page |
| `src/styles.css` | All styles. Colors, type sizes and spacing rules are at the top |

The formula and rules shown in the app are written from the same constants the code uses, so changing a number changes both.

## Desktop window (optional)

`electron/` opens the built app in a desktop window. It adds no features and is not part of the web build.

```
npm run build
cd electron
npm install
npm start
```
