# FINDIT — Lost & Found

A mobile-first lost and found board for Herat, Afghanistan, designed to scale to any city. Version 1 runs entirely in the browser with no API keys, accounts, or database setup.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Production

```bash
npm run build
npm run start
```

## Deploy on Vercel

Import the repository or run `vercel` in this folder. Next.js is detected automatically — no environment variables are required.

## How it works

- **Demo feed**: four realistic Herat listings (two lost, two found) are loaded on every visit so the feed is never empty.
- **Report an item**: choose Lost or Found, fill in the details, attach an optional photo (converted to an optimised data URL in the browser) and post. New posts appear at the top of the feed.
- **Persistence**: user posts are stored in `localStorage` under `findit.items.v1` and merged with the demo items on refresh. Nothing leaves the device in Version 1.
- **Search and filters**: instant search across titles, descriptions, locations and categories; status tabs; category pills; newest/oldest sort.
- **Contact / Claim**: reveals the poster's contact info, builds a ready-to-send message, deep-links to WhatsApp or a phone call, and copies the message with one tap.

## Structure

```
app/            layout, page, icons, global styles
components/     header, hero, filter bar, item card, modals, footer, app shell
lib/            types, demo data, localStorage helpers, utilities
public/demo/    local SVG illustrations for the demo items
```
