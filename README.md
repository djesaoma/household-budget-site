[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/djesaoma/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/djesaoma/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

[Bounty page](https://make.fun/bounty/best-household-budget-site-20261126-1457)

# Hearth — room for what matters

An original, private household budget for the fictional Alder family: Jamie and Morgan. A calm navy workspace, translucent cards, original SVG charts, and a little clarity around everyday money. All assets and calculations live in `app/`. No dependencies, external fonts, analytics, bank connections, or remote requests.

## Run locally

Use Node 22.18 or newer and run `node serve.ts`. Open the local address printed by the server. For a specific port, run `node serve.ts --port 8123`. Any static server with `app/` at its root also works. There is no build step. ES modules require serving the files rather than opening a file URL.

## Explore

- `#/` — Overview: income, spending, savings, available cash, category donut, two-month comparison, budget health, recent transactions.
- `#/budget` — Budget: ten editable monthly limits, actual usage, remaining balances, warnings, allocation total. Each month has its own plan.
- `#/expenses` — Expenses: 48 original transactions across October–November 2026, live search, month and category filters, a validated add form, deletion with an Undo action that remains until dismissed or replaced by the next notification.
- `#/goals` — Savings goals: emergency fund, cabin holiday, and a completed laptop fund. Contributions create real savings ledger entries, update goal balances, and reduce available cash. The selected month carries across sections.
- `#/insights` — Insights: largest spending category, largest absolute category change, year-end illustration, emergency runway, and the Alders’ budgeting rhythm.

## How the numbers work

All amounts are stored as integer cents and displayed in USD. Monthly take-home income is $8,200 ($4,600 + $3,600). The initial plan allocates $7,800, including a $2,200 savings allowance, leaving $400 unallocated. Actuals come only from transactions. Spending excludes savings transfers; available cash is income minus spending minus savings transfers. A category balance is its limit minus actual usage. A budget edit changes the plan, not the cash already spent. In November, $4,699.67 spent + $1,500 transferred to savings + $2,000.33 available = $8,200 income. The $7,800 plan has $1,600.33 left; adding $400 unallocated reconciles to the same $2,000.33 available.

The fictional snapshot is November 26, 2026. The full monthly income is already received. Dates are limited to October 1–November 26. October is complete; November is month to date, clearly marked in comparisons. Savings goals start with $9,050 on October 1; their current balances include all linked transfers in both months. The year-end illustration uses recorded savings plus the selected month’s pace for remaining calendar months and assumes no withdrawals or interest. Runway divides the current emergency fund by essential expenses per elapsed day in the selected month.

Budgets, new entries, and deleted entries persist under the versioned `hearth-alder-budget-v1` localStorage key. Input is validated on load and before mutations; user text is escaped before rendering. If browser storage is unavailable, an on-screen warning explains that changes may not persist. A saved ledger that fails validation is discarded as a whole for this session, so it cannot partially overwrite the starting figures. Browser storage is device-specific and is not a backup. Clearing that key restores the fictional starting ledger.

## Accessibility and interaction

System fonts, visible labels and inline errors, a skip link, semantic tables and navigation, active-route state, native modal focus handling, keyboard focus rings, 44-pixel controls, hover effects limited to hover-capable devices, reduced-motion support, and responsive layouts. Budget inputs have visible USD labels, mobile inputs use 16-pixel text at the default font size, and multi-field expense errors include a linked summary. Chart captions name both spending and savings and show exact cents. Goal percentages use one decimal and cannot announce completion while money is still needed. The page’s content security policy blocks remote assets, remote scripts, fonts, and data connections. SVG charts have accessible summaries, legends, and hover titles; exact transaction amounts remain available in the ledger. Savings progress is clamped visually, while real amounts remain visible.

## Package for make.fun

Run `MAKEFUN_OUTPUT_DIR=/tmp/budget-out node main.ts` (or omit the environment variable for `/output`). The Node-standard-library entry replaces only the output’s generated `app/`, `screenshots/`, and `dossier.json` artifacts, copies the current site and externally supplied images, then calls the unchanged `buildDossier` kit to write `dossier.json`. The kit requires at least one valid PNG/JPEG screenshot and enforces a maximum of four, each no more than 256 KiB. The external capture workflow should supply the four views listed in `shots.json`; their descriptions document the intended initial states. The route and viewport fields remain unchanged. This project deliberately does not generate screenshots. Without those external images, packaging copies the app and then exits with a clear missing-screenshot error rather than fabricating a dossier.

`window.__shotReady` is set after each synchronous route render for the external capture workflow. No repository creation or bounty submission is part of this app.

MIT licensed. `LICENSE` and `vendor/makefun-frontend.ts` remain unchanged.

## Verification notes

JavaScript passed Node syntax and Acorn parsing; CSS passed PostCSS parsing. Arithmetic checks covered both months, empty ledgers, independent monthly budgets, goal transfers and reversals. Event handlers were exercised with document stubs for form validation, additions, goal caps, live edits, deletion/undo, routing, skip navigation, and storage reload. All ten month/view combinations were checked for unique IDs, input labels, valid error references, and SVG names. The kit’s dependency walker found no missing or external references. The server’s request handler returned the expected local-file responses in process.

This execution sandbox denied binding port 8123 and denied Chromium startup. Consequently live curl requests and visual checks at the requested viewport sizes could not be completed here. The actual dossier command copied the site, then stopped at the kit’s missing-screenshot check because external screenshots have not yet been provided. No screenshots or substitute images were generated. Source-level checklist checks cover labels, focus, contrast pairs, motion preferences, and layout declarations; actual screen-reader behavior, viewport reflow, zoom, and rendered appearance still require a browser and are not claimed as verified here.
