# FINDIT — Lost & Found for Campuses & Venues

A mobile-first lost and found board for universities, schools, hospitals, offices and conferences. Started in Herat, Afghanistan and built to scale to any city. Version 2 stores every listing in Neon Postgres so staff, security desks and owners share one live board per venue.

## Run locally

```
npm install
```

Create `.env.local` with your Neon Postgres connection string (see `.env.example`):

```
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"
```

```
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production

```
npm run build
npm run start
```

## Deploy on Vercel

Import the repository and connect a Neon Postgres database. The Neon integration adds `DATABASE_URL` automatically. The `items` table is created on the first request and the four venue demo listings are seeded automatically.

## How it works

- **Venue boards**: every item belongs to a venue — Herat University, Herat Regional Hospital, Schools & Academies, Office / Conference, or Public / Other — alongside a specific room or area. Cards show a venue badge and the filter bar can narrow the board to one venue.
- **Demo feed**: four realistic venue listings (Herat University, Herat Regional Hospital, Jami High School and a Herat tech conference) are loaded on first run so the feed is never empty.
- **Smart search**: the hero search bar suggests matching venues, categories and live items as you type or focus, with Arrow Up/Down, Enter, Escape and click-to-select.
- **Report an item**: choose Lost or Found, fill in the details, pick the venue, attach an optional photo (optimised to a data URL in the browser) and post to `/api/items`.
- **API**: `GET /api/items` returns items newest first and accepts `q`, `status`, `category`, `venue` and `sort`; `POST /api/items` validates and saves a new item. Both routes send `Access-Control-Allow-Origin: *` and support `OPTIONS` preflight requests.
- **AI agent discovery**: `GET /.well-known/ai-plugin.json`, `GET /api/agent-info` and `GET /openapi.json` expose a machine-readable manifest and an OpenAPI 3.0 specification for the items API. All discovery routes are CORS-enabled.
- **Contact / Claim**: reveals the poster's contact info, builds a ready-to-send message, deep-links to WhatsApp or a phone call, and copies the message with one tap.

## Structure

```
app/api/items/  GET and POST route handlers backed by Neon Postgres
app/api/agent-info/  AI agent discovery manifest
app/.well-known/ai-plugin.json/  AI plugin manifest
app/openapi.json/  OpenAPI 3.0 specification
app/            layout, page, icons, global styles
components/     header, hero with autocomplete, filter bar, item card, modals, footer, app shell
lib/            types, venues, demo data, database client, validation, discovery, API client, utilities
public/demo/    local SVG illustrations for the demo items
```
