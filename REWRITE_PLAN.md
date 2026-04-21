# Jargon.fyi — SvelteKit Rewrite Plan

> **Handoff document.** This is a full rewrite of an existing Gatsby 2.x / React 16 static glossary site into SvelteKit + TypeScript. The current codebase will be entirely replaced — no need to preserve Gatsby files, no backwards compatibility.

---

## 1. Context

**What the site is today:** `jargon.fyi` (deployed as `glossary.llatent.space`) — an AI engineering glossary. ~235 terms sourced from a CSV, rendered as a static site with client-side fuzzy search and type filtering.

**Why rewrite:** Gatsby 2.x is four major versions behind, pinned to React 16, and the whole stack is aging badly. The eventual vision is a multi-tenant site where users create their own dictionaries (public/private, per-tenant subdomains or subfolders, auth, DB). **That vision is out of scope for this rewrite.** This rewrite only ports the existing single-glossary functionality to SvelteKit so the next phase has a modern foundation.

---

## 2. Non-Goals (explicit)

These will come later, **do not build them now:**

- No authentication / user accounts
- No database (JSON file is the data layer)
- No multi-tenancy / subdomains / per-user dictionaries
- No public/private distinction
- No CMS, no admin UI, no create/edit flows
- No deployment config (Vercel adapter etc. can be added at the end but no domains)
- No analytics, no cookie banners
- **No Tailwind CSS.** The user strongly prefers plain CSS. The existing stylesheet must be preserved verbatim — do not rewrite styles into utility classes or a different CSS framework.

---

## 3. Tech Stack

| Concern | Choice |
|---|---|
| Framework | SvelteKit (latest stable) |
| Language | TypeScript |
| Package manager | pnpm (or npm — match user's preference) |
| Styling | Plain CSS, global stylesheet (existing `style.css` carried over unchanged) |
| Fuzzy search | `fuse.js` (already used in current codebase — keep same behavior) |
| Slug generation | `@sindresorhus/slugify` or equivalent (replaces `url-slug`) |
| CSV parsing (build-time, one-shot) | `papaparse` or `csv-parse` |
| Prerendering | SvelteKit's static adapter, prerender every route |

No runtime DB. No server routes. The output should be a fully static site.

---

## 4. Source Data

**File:** `src/AI Glossary.csv` (235 rows). Columns:

```
type, term, link, related, acronym, synonyms, explanation, tags, short_description, priority, updated
```

**Field notes:**
- `type` — one of `Tool`, `Term`, `Resource` (drives the filter chips)
- `term` — display name (also the source of the slug)
- `link` — optional external URL
- `related` — comma-separated term names (used to render related-terms list on detail page)
- `acronym`, `synonyms` — string or empty
- `explanation` — long-form text, may contain `\n\n` paragraph breaks
- `short_description`, `priority`, `updated` — present in CSV but **not used in current UI**; carry them through in the data model anyway
- `tags` — comma-separated, not currently rendered (carry through)

**Data conversion (one-shot):**

1. Write a small Node script (`scripts/csv-to-json.ts`) that reads the CSV, parses it with Papaparse, computes a `slug` for each row (`slugify(term, { lowercase: true })`), drops rows with empty `term`, and writes `src/lib/data/glossary.json`.
2. Run it once. Commit the JSON. The script stays in the repo for future re-runs.
3. Pages/components import the JSON directly (`import glossary from '$lib/data/glossary.json'`). TypeScript types live in `src/lib/data/types.ts`.

**TypeScript type:**

```ts
export type TermType = 'Tool' | 'Term' | 'Resource';

export interface GlossaryEntry {
  slug: string;
  term: string;
  type: TermType;
  acronym: string;
  synonyms: string;
  explanation: string;
  link: string;
  related: string;       // comma-separated raw string
  tags: string;          // comma-separated raw string
  short_description: string;
  priority: number;
  updated: string;       // ISO-ish string from CSV
}
```

---

## 5. Target File Structure

```
jargon.fyi/
├─ src/
│  ├─ app.html
│  ├─ app.d.ts
│  ├─ lib/
│  │  ├─ data/
│  │  │  ├─ glossary.json          ← generated from CSV
│  │  │  ├─ glossary.ts            ← typed export + helpers (sort, filter, search)
│  │  │  └─ types.ts
│  │  ├─ components/
│  │  │  ├─ Header.svelte          ← title + fuzzy search input
│  │  │  ├─ Menu.svelte            ← type filter chips
│  │  │  ├─ TermList.svelte        ← alphabetical grouped list (columns)
│  │  │  ├─ Breadcrumb.svelte      ← all › type › term
│  │  │  └─ Footer.svelte
│  │  ├─ styles/
│  │  │  └─ style.css              ← carried over VERBATIM from current repo
│  │  └─ assets/
│  │     ├─ GT-Walsheim-Pro-Regular.woff / .woff2
│  │     ├─ GT-Sectra-Display-Regular.woff / .woff2
│  │     ├─ search.svg, x.svg, cross.svg, arrow.svg, link.svg, grid.png
│  │     └─ (etc. — copy everything from current src/assets/)
│  └─ routes/
│     ├─ +layout.svelte            ← imports global style.css, wraps everything
│     ├─ +layout.ts                ← `export const prerender = true;`
│     ├─ +page.svelte              ← home
│     ├─ about/
│     │  └─ +page.svelte
│     └─ [slug]/
│        ├─ +page.svelte           ← term detail
│        └─ +page.ts               ← `entries()` returns all slugs
├─ static/
│  ├─ favicon.ico, favicon-16x16.png, favicon-32x32.png
│  ├─ icon.png
│  └─ image.png                    ← OpenGraph card
├─ scripts/
│  └─ csv-to-json.ts
├─ svelte.config.js
├─ vite.config.ts
├─ tsconfig.json
├─ package.json
└─ README.md
```

**What to delete / not carry over:**
- All `gatsby-*.js` files
- `src/components/layout.js` — unused in real pages
- `src/components/singleComponent.js` — unused
- `src/components/listPage.js` — unused (uses react-router-dom)
- `src/components/ScrollToTop.js` — unused (SvelteKit handles scroll by default)
- `src/templates/blog-post.js` — stub, unused
- `src/pages/my-files.js` — dev/debug page
- `src/utils/typography.js` — Typography.js theme not needed (the real styling lives in `style.css`)
- `static.json`, `Procfile`, `config/nginx.conf.erb` — Heroku deploy leftovers; the static site won't need them
- `enriched_data_final.csv` — confirm with user; looks like an alt data source, ignore unless user says otherwise
- `favicon_io.zip` — leave in place, not needed in build

---

## 6. Routes & Behavior

### 6.1 `/` — Home (port of `src/pages/index.js`)

Renders:
- `<Header />` — with search
- `<Menu filters={['Tool', 'Term', 'Resource']} />`
- `<TermList terms={filteredTerms} />`
- `<Footer />` — "Designed and Developed by André Boekhorst for llatent.space"

State: `activeTypes: Set<TermType>` — driven by Menu. Filtered list is a `$derived` from the full glossary + active types.

**Full SEO meta tags** (port from current `Helmet` block in `index.js`) — use `<svelte:head>`:

```html
<svelte:head>
  <title>AI Engineering Glossary - By llatent.space</title>
  <meta name="description" content="Comprehensive glossary of AI engineering terms, concepts, and definitions for machine learning practitioners and developers. - By llatent.space" />
  <meta property="og:title" content="AI Engineering Glossary - By llatent.space" />
  <meta property="og:description" content="..." />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://glossary.llatent.space" />
  <meta property="og:image" content="https://glossary.llatent.space/image.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="..." />
  <meta name="twitter:description" content="..." />
  <meta name="twitter:image" content="https://glossary.llatent.space/image.png" />
  <meta name="keywords" content="AI, machine learning, engineering, glossary, ML terms, artificial intelligence, developer resources" />
  <meta name="author" content="llatent.space" />
  <link rel="canonical" href="https://glossary.llatent.space" />
</svelte:head>
```

### 6.2 `/about`

In the current codebase this is almost a literal clone of `/` with a different footer ("Brought to you by LatentSpace"). Port it as such — same Header + Menu + TermList, different Footer. Consider whether About should actually be an about page rather than a term list clone; current behavior is the list clone, **keep that behavior** for parity.

### 6.3 `/[slug]` — Term Detail (port of `src/components/term.js`)

`+page.ts`:
```ts
import glossary from '$lib/data/glossary.json';
export const prerender = true;
export function entries() {
  return glossary.map(t => ({ slug: t.slug }));
}
export function load({ params }) {
  const entry = glossary.find(t => t.slug === params.slug);
  if (!entry) throw error(404);
  return { entry, all: glossary };
}
```

`+page.svelte` renders:
- `<Header />`
- `<Breadcrumb term={entry} />` — `all › {type} › {term}`
- Left side column:
  - "view all" back link → `/`
  - "related:" heading
  - Related terms, parsed from `entry.related.split(',')`, filtered to only those whose slug exists in the glossary (preserves current behavior — see `term.js` line 44-48)
- Main column:
  - Term title, external `link` (if any)
  - **Explanation paragraphs:** split on `\n\n`. First paragraph shown by default. Remaining paragraphs hidden behind a "More..." toggle (port from current `showAllParagraphs` state).
  - **LLM prompt links** (bottom of definition):
    - Perplexity: `https://www.perplexity.ai/search?q={encodeURIComponent("Could you explain: " + term)}`
    - ChatGPT: `https://chatgpt.com/?q={encodeURIComponent("Could you explain: " + term + " - " + explanation)}`
    - Claude: `https://claude.ai/new?q={encodeURIComponent("Could you explain: " + term + " - " + explanation)}` (note: current code has typo `Clade`, fix it to `Claude`)
- Footer list: `<TermList terms={all} />` wrapped in `.footerList` class — same component re-used, full list shown below the definition
- Page `<title>{term} | AI Engineering Glossary</title>`

---

## 7. Component Port Notes

### 7.1 `Header.svelte`

Ports `src/components/headerComponent.js`. Contains the title text "AI Engineering Glossary" and the search input.

**Search behavior (preserve exactly):**
- Fuse.js options: `{ shouldSort: true, threshold: 0.2, location: 0, distance: 100, minMatchCharLength: 2, keys: ['term'] }`
- Searches across all terms, filters out entries with empty `term`
- Shows results in an overlay `<div class="searchResults">` — absolute-positioned, full-width
- Clicking a result navigates via SvelteKit's `goto()` to `/{slug}`
- **Global keypress focuses the search input** when query is empty (current behavior — when user starts typing anywhere, search takes focus). Port via `onMount` + `document.addEventListener('keypress', ...)` in Svelte; clean up on destroy.
- Close button (X icon) clears query and blurs input
- Submit (Enter): if there are results, navigate to the first; else clear and blur

Use `$state` for query, results, focus state. Use `$derived` for results if possible (re-running Fuse on every keystroke is fine at 235 entries).

### 7.2 `Menu.svelte`

Ports `src/components/menuComponent.js`. Filter chip bar.

Props: `filters: TermType[]`, bindable `active: TermType[]`.

**Filter toggle logic (preserve current weird behavior):**
- On click:
  - If all filters are currently active → replace active list with just `[clickedFilter]` (i.e., "solo" behavior)
  - Else if only one filter active and it's the clicked one → do nothing (can't have zero active)
  - Else if clicked filter is currently active → remove it
  - Else → add it
- Disabled chip (not in active list) gets `.disabled` class
- Right side shows a link to `http://llatent.space` ("by llatent.space")

### 7.3 `TermList.svelte`

Ports `src/components/listComponent.js`. Alphabetically-grouped column list.

- Sort terms by slug (A→Z)
- Group by first letter of slug → insert `<h1>{letter}</h1>` when the letter changes
- Each item: `<a href="/{slug}" class={type}>{term}</a>`, optionally followed by an external link icon (`<a class="link" href={link}>`) when `entry.link` is set
- Skip entries with empty `term`
- CSS handles the responsive columns (4 / 2 / 1) — do not reimplement in JS

### 7.4 `Breadcrumb.svelte`

Ports `src/components/crumbComponent.js`.

- Desktop: `all › {type} › {term}` — "all" links to `/`, type links to `/?active={type}` (**note:** the current home doesn't actually read this query param; preserving the link is fine but don't bother wiring it up unless trivial)
- Mobile (`<900px`): just "View all" back link
- Right side: `http://llatent.space` link (same as Menu)

### 7.5 `Footer.svelte`

Two variants in the current code — home says "Designed and Developed by André Boekhorst for llatent.space", about says "Brought to you by LatentSpace". Easiest: make Footer take a `variant` prop or just inline the footer in each page (it's a one-liner).

---

## 8. Styling Rules

- **Copy `src/style/style.css` VERBATIM** to `src/lib/styles/style.css`. Do not refactor, modernize, or split. Every class name used in components must match the CSS.
- Update the two font `@font-face` URLs and the asset URLs (`grid.png`, `link.svg`, `arrow.svg`, `x.svg`) so they resolve correctly relative to the new location. Easiest: import the asset files via Vite (`import fontUrl from '$lib/assets/GT-Walsheim-Pro-Regular.woff2'`) and inject as inline style, OR just drop all assets into `static/` and reference as absolute paths (`/GT-Walsheim...`). **Prefer the `static/` approach** — simpler and matches how the original works.
- `@media (prefers-color-scheme: dark)` uses `filter: invert(95%)` on body. Quirky but intentional — keep it.
- Import the global stylesheet once in `src/routes/+layout.svelte`:
  ```svelte
  <script>
    import '$lib/styles/style.css';
    let { children } = $props();
  </script>
  {@render children()}
  ```

**Absolutely no Tailwind, no UnoCSS, no CSS-in-JS, no PostCSS plugins beyond SvelteKit defaults.**

---

## 9. Setup Steps (run order)

1. **Clear the repo** — delete all Gatsby files (`gatsby-*.js`, `src/`, `node_modules/`, `package-lock.json`, `static.json`, `Procfile`, `config/`, `docs/`). Keep `README.md` (rewrite it), `LICENSE`, `favicon.ico`, and the CSV.
2. **Scaffold SvelteKit:**
   ```bash
   pnpm create svelte@latest .
   # Pick: Skeleton project, TypeScript, no ESLint/Prettier preference (user can decide), no Playwright/Vitest
   pnpm install
   ```
3. **Install deps:** `pnpm add fuse.js @sindresorhus/slugify` and `pnpm add -D papaparse @types/papaparse`.
4. **Copy assets** — move fonts and SVGs from old `src/assets/` to new `static/` (or `src/lib/assets/` if preferred).
5. **Copy the CSV** into the new repo (e.g., `src/lib/data/AI Glossary.csv`) — used by the conversion script, not at runtime.
6. **Write and run the conversion script** `scripts/csv-to-json.ts`. Output `src/lib/data/glossary.json`.
7. **Port the global stylesheet** verbatim; wire it up in `+layout.svelte`.
8. **Build components** in order: `Header`, `Menu`, `TermList`, `Breadcrumb`, `Footer`.
9. **Build routes:** `/`, `/about`, `/[slug]`.
10. **Add the `@sveltejs/adapter-static` adapter** in `svelte.config.js`, set `prerender = true` in the root layout.
11. **Build + preview:** `pnpm build && pnpm preview`. Verify every term page renders, search works, filters work, dark mode works, responsive columns work.

---

## 10. Acceptance Criteria

The rewrite is done when:

- [ ] `pnpm build` produces a fully-static output with every term slug prerendered
- [ ] `/` renders the alphabetical term list, columns responsive (4 / 2 / 1)
- [ ] Type filter chips work with the same toggle behavior as the original
- [ ] Header search is fuzzy-matching via Fuse with the same options; typing anywhere on the page focuses it when empty
- [ ] Clicking a search result navigates to `/{slug}` and the detail page renders
- [ ] Term detail page shows breadcrumb, related terms (only those whose slug exists), first paragraph of explanation with "More..." expander, and the three LLM prompt links (Perplexity / ChatGPT / Claude)
- [ ] The term detail page includes the full footer list of all terms
- [ ] `/about` exists and mirrors `/` (current behavior — NOT a true about page)
- [ ] `style.css` is byte-for-byte the same as the current one (asset URL fixes aside)
- [ ] OpenGraph + Twitter meta tags are present on `/`, title tags on term pages
- [ ] Dark mode inversion works
- [ ] No Tailwind, no CSS frameworks, no utility-class styling

---

## 11. Out of Scope (Future Phases)

For the user's eventual multi-tenant vision, future phases will add (in rough order):

1. **Database** — Supabase or Neon+Drizzle, migrate `glossary.json` into a `dictionaries` + `terms` schema
2. **Auth** — magic-link or OAuth via Lucia / Auth.js
3. **Tenant model** — users can create their own dictionaries (one user, many dicts), each dict has a slug and visibility (`public` | `private`)
4. **Routing** — decide between subdomains (`acme.jargon.fyi`) vs subfolders (`jargon.fyi/acme/term`). **Subfolders are better for SEO** (consolidates domain authority); subdomains isolate tenants. User preference pending — note this decision in the follow-up phase.
5. **CRUD UI** — create dict, add/edit/delete terms, invite collaborators
6. **SEO hardening** — per-tenant sitemaps, `schema.org/DefinedTerm` structured data on term pages, canonicals
7. **Deployment** — Vercel or Cloudflare with wildcard DNS if subdomains are chosen

Do not build any of this in the current rewrite. The JSON-file data layer is deliberate — it makes the migration to a real DB a targeted change later, instead of coupling the UI layer to a DB too early.
