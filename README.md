# MangoByte

[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)](https://mangobyte-dev.professor-eggs.workers.dev)
[![Node.js 24](https://img.shields.io/badge/Node.js-24-417E38?logo=nodedotjs&logoColor=white)](./.node-version)
[![Built with Vite](https://img.shields.io/badge/Built_with-Vite-646CFF?logo=vite&logoColor=white)](./package.json)

MangoByte is Xavier Lloyd’s personal site, laid out like a desktop computer. Open a folder to explore side projects, networking notes, tabletop games and the bookshelf. Effect UI manages the windows and mobile tabs, and Vite builds the static site.

**[Visit MangoByte ↗](https://mangobyte-dev.professor-eggs.workers.dev)**

## Run locally

Use Node 24 (see `.node-version`), then run `npm ci` and `npm run dev`. The Effect UI inspector appears in development. The dev server also exposes the read-only MCP tools at `http://127.0.0.1:4774/mcp`. The included `.mcp.json` points compatible clients at that endpoint. Effect UI and its developer tools use pinned builds from the same upstream commit.

Run `npm run build` and `npm run preview` to try the production build.

## Write a post

Create a file such as `content/tabletop/next-game/index.md`. Put photos alongside it. A single Markdown file such as `content/tabletop/next-game.md` also works. Folders become navigation automatically. An optional `_index.md` with a heading sets a folder’s display title.

```md
# Next game

One sentence for the directory listing.

The first session went a little sideways.

![Our board after the last turn](table.jpg)
```

The first heading is the window title. The first paragraph is the summary. Everything after that is the post body. For projects you can add sections for motivation or why you paused whenever you have something to say. Files in this repository are public. The playful locked folder is a puzzle.

## Deploy with Cloudflare Workers Builds

Deploy a copy to your own Cloudflare account.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/professor-eggs/mangobyte.dev)

For a manual setup, use the following build settings.

1. In Workers & Pages, create a Worker from GitHub and grant Cloudflare access to **professor-eggs/mangobyte.dev**.
2. Name the Worker **mangobyte** to match `wrangler.jsonc`. Select **main** as the production branch and the repository root as the working directory.
3. Use **npm run build** as the build command and **npx wrangler deploy** as the deploy command. If a Node version is requested, use the version in `.node-version`.
4. Save and deploy, then open the assigned workers.dev URL. Each subsequent push to main, including a merged pull request, publishes a successful build automatically.
5. When ready to replace the current homepage, add **mangobyte.dev** under the Worker's **Settings → Domains & Routes → Custom Domain**. Review the existing apex DNS record during cutover.

`wrangler.jsonc` serves the files in `dist/` directly. No application server or database is required. To check the asset deployment locally, run `npm run build` followed by `npx wrangler deploy --dry-run`.

[Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) · [Static asset pricing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)
