# Bundle Builder

A multi-step security system builder with a live review panel. Built with React 19, TypeScript, Tailwind CSS 4 and Vite.

## Run it

Requires Node 22.12 or later.

```bash
npm install
npm run dev
```

Open the URL that Vite prints (usually http://localhost:5173).

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks and builds to `dist/` |
| `npm run preview` | Serves the production build |
| `npm test` | Runs the unit tests |
| `npm run lint` | Runs Oxlint |

## How it works

- **Data:** [`src/data/catalog.json`](src/data/catalog.json) holds the steps, products, variants, prices, shipping and the starting selection. The components have no per-product markup. Prices are whole cents.
- **State:** one reducer in [`src/lib/builder.ts`](src/lib/builder.ts) stores the open step, the active variant per product, and a quantity per line. A line is a product plus a variant, such as `cam-v4:white`. The cards and the review panel read the same quantities, so they cannot drift apart. Counts, lines and totals are calculated from that state.
- **Styling:** Tailwind utilities in the components. The design's colors, type sizes and breakpoints are theme tokens in [`src/index.css`](src/index.css).
- **Saving:** "Save my system for later" writes the state to `localStorage`. On load it is checked against the current catalog: unknown items are dropped and quantities are clamped.

## Decisions and tradeoffs

- **Font:** the design uses Gilroy, plus TT Norms Pro on the Checkout button. Both are commercial, so I used Urbanist, the closest free match, with `size-adjust` tuned to Figma's text widths. Letter shapes differ slightly.
- **Wyze Cam Pan v3 price:** the design shows $34.98 on the card but $47.98 for two in the review panel. The optional `bundlePrice` field reproduces both, and the total uses the review price.
- **Totals:** these follow the design's arithmetic. The total includes the first month of the plan, and the struck-through $5.99 shipping is not counted in the savings.
- **Financing:** the design gives one example, $19.19/mo on $187.89, and no terms. I scale that ratio with the total.
- **Steps 2 to 4:** the design only shows them collapsed. They reuse the camera card with the products from the review panel, and I wrote their short descriptions.
- **Required hub:** its quantity is fixed at 1, matching its disabled stepper in the design. The plan is limited to 1 and is removed from its card in step 2.
- **Card minus button:** the design greys it out at 1 as well as 0. It looks that way here, but still works at 1 so an item can be removed.
- **Variant names in the review panel:** shown only when needed, meaning for a non-default color or when several colors of one product are chosen.
- **Tablet and phone:** these follow the other two frames in the Figma file. Below 1240px the review panel moves under the builder.

## Not finished

- Checkout opens a confirmation only, and the "Learn More" links all go to the Wyze home page.
- The card photo does not change with the color, because the design only has small swatches of the other colors.
- There is no backend. The JSON is bundled with the app.
