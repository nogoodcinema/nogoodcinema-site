# No, Good Cinema

Production static site for [nogoodcinema.com](https://nogoodcinema.com). Built with Astro, hosted at **$0 on Cloudflare Pages**, and edited visually in **Pages CMS**. No paid backend and no server runtime.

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

## Cloudflare Pages

Connect this GitHub repository (`nogoodcinema/nogoodcinema-site`) in Cloudflare Pages.

| Setting | Value |
| --- | --- |
| Framework preset | Astro |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` |
| Node.js version | `22` |

Production branch: `main`. After the first deploy, add the custom domain `nogoodcinema.com` (and `www` if you want it) in the Pages project.

Cloudflare Pages rebuilds automatically when `main` changes, including commits saved from Pages CMS.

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

Saving in Pages CMS commits to GitHub. Cloudflare Pages then rebuilds the live site.

To change the default palette for every visitor, set **Active colour theme** in Site settings to `bourbon-purple`, `midnight-blue`, or `obsidian-amber`. The header and footer pills only preview a palette in that browser.

## Site map

- `/` — home hub, quick links, latest posts, reference room
- `/blog` and `/blog/[slug]` — Markdown blog
- `/gear` — Amazon AU affiliate catalog (no Amazon product images)
- `/consulting` — three consulting tiers and the free questionnaire
- `/tools` — toolkit placeholder until the public launch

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
