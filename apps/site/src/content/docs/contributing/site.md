---
title: This site
description: How the documentation site is built, where content lives and how it deploys to Cloudflare.
---

The site lives in `apps/site/`. It is an [Astro Starlight](https://starlight.astro.build) static build served by Cloudflare Workers static assets at `https://uh.agenticeng.app`.

## Two kinds of pages

| Kind | Where you edit | How it gets here |
|---|---|---|
| **Guides** (Start here, How it works, Reference, Road to 1.0, Contributing) | `apps/site/src/content/docs/**` | Written for the site. |
| **Source documents** | The repository's own `docs/`, `specs/` and `CHANGELOG.md` | `apps/site/scripts/sync-docs.mjs` mirrors them into `src/content/docs/source/` before every `dev` and `build`. The mirror is gitignored. |

The repository Markdown stays the single source of truth. The sync script lifts each file's first `# Heading` into the page title, maps `README.md` to the folder index, and rewrites relative links: a link to another mirrored Markdown file becomes a site route, and a link to anything else (source files, scripts, fixtures) goes to the file on GitHub. Nothing is copied by hand, so the mirror cannot drift the way `apps/docs/content/` did.

## Code map

The **Code map** section and the [interactive explorer](/explorer/) are generated from a knowledge graph of the codebase, `apps/site/codemap/knowledge-graph.json`, produced by [Understand-Anything](https://github.com/Egonex-AI/Understand-Anything) (MIT). On every build, `scripts/sync-codemap.mjs` turns the graph into the overview, guided tour, hotspots and one page per layer, and copies it next to the explorer. The explorer itself is the dashboard's static build, committed under `public/explorer/`; `scripts/build-explorer.sh` rebuilds it from a pinned Understand-Anything commit.

To refresh the graph after the code changes:

1. Install the plugin in Claude Code: `/plugin marketplace add Egonex-AI/Understand-Anything`, then `/plugin install understand-anything`.
2. From the repository root on the commit to document, run `/understand --exclude "tests/*,acceptance/*,docs/*,specs/*,examples/*,apps/site/*,.harness/*,.github/*"`. Later runs are incremental.
3. Copy `.ua/knowledge-graph.json` and `.ua/meta.json` into `apps/site/codemap/`, and commit them. Do not commit the rest of `.ua/`.

The first full analysis reads every file with a model, so it costs real tokens; incremental runs only re-read changed files. Structure (files, symbols, imports, calls) comes from tree-sitter; summaries, layers and the tour are model-written, so review them like any generated artifact.

## Local development

```sh
cd apps/site
bun install --frozen-lockfile
bun run dev        # sync + astro dev on http://localhost:4321
bun run build      # sync + static build into dist/
bun run preview    # serve dist/ through wrangler, like production
```

Node 22.23.4 or newer is required by the pinned Astro 7.4.14 (`engines` in `apps/site/package.json`). Search is built at build time by Pagefind, so it only works in `build` and `preview`, not in `dev`.

## Deployment

`.github/workflows/deploy-site.yml`:

- **Pull requests** that touch `apps/site/`, `docs/`, `specs/` or `CHANGELOG.md` build the site, then deploy a **preview** with `wrangler deploy --env preview` to the Worker `uh-site-preview` on `workers.dev` (no custom domain). The preview URL is printed in the job summary. The latest PR push wins; there is one shared preview. Fork PRs have no secrets and only build. A broken link to a sidebar page or a malformed frontmatter fails the build.
- **Pushes to `main`** (and manual dispatch) build, then run `wrangler deploy` in the same job (no artifact hand-off, so deploys do not depend on Actions storage quota) with `apps/site/wrangler.jsonc`: a static-assets-only Worker named `uh-site` with the custom domain `uh.agenticeng.app`.

Prerequisites, done once by an account admin:

1. The `agenticeng.app` zone is on the same Cloudflare account as the `CLOUDFLARE_ACCOUNT_ID` secret.
2. The `CLOUDFLARE_API_TOKEN` secret can edit Workers scripts and routes and DNS on that zone. The token the old docs deploy used works if it covers the new zone.

Wrangler creates the DNS record and certificate for the custom domain on first deploy.

## The retired site

`apps/docs` (fumadocs on TanStack Start, deployed by Alchemy to `uh.agenticengineering.lat`) was removed in PR #250, with its `deploy-docs.yml` workflow and `scripts/sync-docs-site.mjs`. It kept a hand-copied mirror of `docs/` that had drifted badly, depended on a beta Nitro build and needed workarounds for Bun crashes during deploy.

The old domain is meant to redirect to this site through a separate Worker in `apps/site/redirect/` (`uh-docs-redirect`). Until that Worker is deployed, the old domain keeps serving the old site. The Worker sends every request to `https://uh.agenticeng.app` with a `301`, mapping the few old routes that have an obvious new home (`/docs/quickstart` to `/start/install/`, for example). To switch it on, once:

1. In the Cloudflare dashboard, delete the old Worker `uh-docs-uh-docs-prod` (or remove its `uh.agenticengineering.lat` custom domain).
2. From `apps/site`: `bunx wrangler deploy -c redirect/wrangler.jsonc`.

The Hermes plugin theme (`apps/hermes-plugin/theme/ultimate-harness.yaml`) and the npm `homepage` now point at `uh.agenticeng.app`, which serves `og.png`, `icon.svg` and `wordmark.svg` from `apps/site/public/`.
