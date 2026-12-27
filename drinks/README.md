# Buy Lolia a drink

A small page with a shop fridge. People pick a drink and pay on Lolia's Selar Show Love page.
There is no server and nothing to install. Open `index.html` to see it.

## Before it goes live

1. **Type the prices in `drinks.js`.** Selar takes 200 to 150,000 naira. Give each drink a different price if you want to tell from the amount which one it was.
2. **Tap every drink once** and check that Selar opens with the right amount.
3. **Send yourself a small real payment** and check that it reaches your Selar dashboard.

The amount is filled in by adding `?amount=` to the Selar link. It worked when tested on 27 December 2026, but it was not in the Selar help pages we could read. If it ever stops, people can still type the amount.

If your Selar link changes, update `SELAR_PAGE` in `drinks.js`.

## Connect it to the portfolio

Once this page has a web address, put that address in `drinkLink` in `dev-portfolio/src/data/links.ts`.
