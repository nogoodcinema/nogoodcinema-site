# No, Good Cinema

Production static site for [nogoodcinema.com](https://nogoodcinema.com). Built with Astro, hosted at **$0 on Cloudflare Workers Static Assets**, and edited visually in **Pages CMS**. No paid backend and no server runtime.

Ash can change copy, links, gear, consulting tiers, blog posts, and the default colour theme without touching HTML or CSS.

## Local development

```bash
npm install
npm run dev
```

```bash
npm run build    # writes the static site to dist/
npm run preview  # serve dist/ locally
```

Node 22 or newer is required.

## Cloudflare Workers

This is a fully static Astro site. [`wrangler.jsonc`](wrangler.jsonc) publishes the `./dist` build with Workers Static Assets. There is no Worker script and no `@astrojs/cloudflare` adapter.

Connect this GitHub repository (`nogoodcinema/nogoodcinema-site`) in the Cloudflare dashboard:

1. Open **Workers & Pages**.
2. Select **+ Create application**.
3. Choose **From Git repository**, then **Continue with GitHub**.
4. Select `nogoodcinema/nogoodcinema-site`.

Use these build settings:

| Setting | Value |
| --- | --- |
| Project name | `nogoodcinema-site` |
| Production branch | `main` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Root directory | `/` |

The project name must match `"name"` in `wrangler.jsonc`. After the first deploy, open **Settings → Domains & Routes → Add → Custom domain** and add `nogoodcinema.com` (and `www` if you want it).

Cloudflare rebuilds automatically when `main` changes, including commits saved from Pages CMS.

## Pages CMS (manual browser editing)

1. Open [https://app.pagescms.org](https://app.pagescms.org) and sign in with GitHub.
2. Install the Pages CMS GitHub App on the `nogoodcinema` account if asked.
3. Open the `nogoodcinema-site` repository.
4. The editor reads [`.pages.yml`](.pages.yml) from the repo root.

Editable content:

| Pages CMS item | File |
| --- | --- |
| Site settings & active colour theme | `src/data/site.json` |
| Linktree-style featured links | `src/data/links.json` |
| Affiliate gear catalog | `src/data/gear.json` |
| Consulting tiers & questionnaire copy | `src/data/consulting.json` |
| Blog posts | `src/content/blog/*.md` |

Saving in Pages CMS commits to GitHub. Cloudflare Workers then rebuilds the live site.

To change the default palette for every visitor, set **Active colour theme** in Site settings to `bourbon-purple`, `midnight-blue`, or `obsidian-amber`. The header and footer pills only preview a palette in that browser.

Display mode defaults to Dim for every new visitor and does not follow the system preference. Visitors can switch to Dark or Light; that choice is stored in the browser.

## Site map

- `/` — home hub, real room photos, quick links, latest posts, reference room
- `/blog` and `/blog/[slug]` — Markdown blog
- `/gear` — Amazon AU affiliate catalog (no Amazon product images) plus Ash's featured-gear photos
- `/consulting` — three consulting tiers and the free questionnaire
- `/tools` — free home theatre toolkit for desktop and mobile browsers

## Affiliate and contact notes

- Amazon AU links use tag `nogoodcinema-22` and are marked `(paid link)`.
- The site footer and `/gear` show: **As an Amazon Associate I earn from qualifying purchases.**
- Do not hotlink or scrape Amazon product images.
- Hello Atmos is a general Dolby Atmos reference catalogue, not an Amazon Music search tool.
- Questionnaire submissions go to `https://formsubmit.co/sales@nogoodcinema.com`. The first FormSubmit delivery may ask Ash to confirm the inbox.
- Public emails: `sales@nogoodcinema.com` and `ash@nogoodcinema.com`.

## Colour themes

- `bourbon-purple` (default): obsidian, royal purple, amber-gold
- `midnight-blue`: cinema navy, sapphire, silver-cyan
- `obsidian-amber`: espresso, tungsten amber, plum

Green is not used as a brand or accent colour.

## Display modes

- `dim` (default): a softer, slightly lighter dark background
- `dark`: the original cinema look
- `light`: a clean light background with dark text

Each display mode works with each colour theme.
