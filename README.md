# jargon.fyi

A SvelteKit static site that renders a glossary from CSV. Built with `adapter-static` so it can be hosted on any static host — including GitHub Pages.

## Fork and deploy your own glossary

1. **Fork this repo** on GitHub.
2. **Edit the CSV** at [src/lib/data/fashion-tech.csv](src/lib/data/fashion-tech.csv). Each row is one glossary entry. You can also rename the section by editing [src/lib/data/sections.json](src/lib/data/sections.json) and the `SECTION` constant in [src/routes/+layout.server.ts](src/routes/+layout.server.ts) and [src/routes/[slug]/+page.server.ts](src/routes/[slug]/+page.server.ts).
3. **Enable GitHub Pages**: in your fork, go to **Settings → Pages → Build and deployment → Source** and pick **GitHub Actions**.
4. **Push to `master`** (or run the workflow manually). The [deploy workflow](.github/workflows/deploy.yml) builds the site and publishes it to `https://<your-user>.github.io/<your-repo>/`.

The workflow auto-derives the base path and site URL from the repo name, so forks work without any config changes.

## Local development

```sh
pnpm install
pnpm dev
```

## Local build

```sh
pnpm build            # builds for local root (/)
pnpm preview          # serves the build

# simulate a GitHub Pages project build:
BASE_PATH=/my-repo PUBLIC_SITE_URL=https://example.github.io/my-repo pnpm build
```

The build output lives in `build/`.
