# SvelteKit Rewrite — 2026-04-17

Full rewrite of Gatsby 2.x / React 16 static glossary site into SvelteKit + TypeScript.

## Cleaned up

- All Gatsby files (`gatsby-*.js`, old `src/`, `node_modules/`, `package-lock.json`)
- Heroku deploy leftovers (`Procfile`, `static.json`, `config/`)

## Scaffolded

- SvelteKit with TypeScript
- Installed `fuse.js`, `@sindresorhus/slugify`, `papaparse`, `@sveltejs/adapter-static`

## Data layer

- `scripts/csv-to-json.ts` — converts the CSV to JSON (236 entries)
- `src/lib/data/glossary.json` — generated data
- `src/lib/data/types.ts` — `GlossaryEntry` and `TermType` types
- `src/lib/data/glossary.ts` — typed export with sort/filter helpers

## Assets & styles

- All fonts, SVGs, and images copied to `static/`
- `style.css` copied verbatim with only asset URL paths updated (`../assets/` → `/`)
- No Tailwind, no CSS frameworks — plain CSS preserved

## Components (Svelte 5 with runes)

- `Header.svelte` — fuzzy search with Fuse.js, global keypress focus, same options
- `Menu.svelte` — filter chips with exact toggle behavior preserved
- `TermList.svelte` — alphabetical grouped list with responsive columns
- `Breadcrumb.svelte` — all > type > term navigation
- `Footer.svelte` — variant prop for home/about/term

## Routes

- `/` — home with SEO meta tags, OG/Twitter cards
- `/about` — mirrors home with different footer (preserved current behavior)
- `/[slug]` — term detail with breadcrumb, related terms, "More..." expander, LLM prompt links (Perplexity/ChatGPT/Claude)

## Bug fixes

- Fixed "Clade" typo to "Claude" in the LLM prompt links

## Build

- `@sveltejs/adapter-static` configured in `svelte.config.js`
- `pnpm build` produces a fully static site with all 236 term pages prerendered
- Preview server confirmed all pages render correctly
