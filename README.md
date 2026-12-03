# Sushi Me Dubai: website concept

Concept/prototype redesign of the Sushi Me Dubai restaurant website (not deployed; not an official site).

## What it is

A front-end-only restaurant site:

- Story-led home page built around a five-state, scroll-driven canvas sequence (rice grain → cut → roll → plate)
- Searchable, filterable menu using the restaurant's public dish names and representative prices
- Cart drawer with a persistent local cart, delivery/collection checkout and demo promo code `ROLL15`
- Validated reservation form with a simulated confirmation
- Responsive layout, mobile navigation and reduced-motion support

Orders, payments and reservations are simulated in the browser. Nothing is sent anywhere. Photography in `public/images` is Unsplash stock used for visual direction.

## Tech stack

- Next.js 16 App Router running on [vinext](https://www.npmjs.com/package/vinext) (Vite)
- React 19 + TypeScript, Tailwind CSS 4
- Cloudflare Workers Vite plugin (local worker runtime)
- Node test runner for render and animation-timeline tests

## Run locally

Requires Node.js 22.13+.

```bash
npm install
npm run dev
npm run build
npm test         # builds, then runs the tests in tests/
```

## Notes

Sushi Me is a trademark of its owner. This project is not affiliated with the restaurant.
