# No, Good Cinema

Production static site for [nogoodcinema.com](https://nogoodcinema.com). Built with Astro, hosted at **$0 on Cloudflare Workers Static Assets**, and edited visually in **Pages CMS**. The consulting questionnaire still delivers to the owner through FormSubmit. A small Worker script sends the visitor a confirmation email through Resend.

Ash can change copy, links, gear, consulting tiers, blog posts, and the default colour theme without touching HTML or CSS.

## Local development

```bash
npm install
npm run dev
```

```bash
npm run build    # writes the static site to dist/
npm run preview  # serve dist/ locally
npm test         # Worker confirmation-handler tests with a mocked Resend call
```

Node 22 or newer is required.

## Cloudflare Workers

This is a static Astro site with one Worker route. [`wrangler.jsonc`](wrangler.jsonc) publishes the `./dist` build with Workers Static Assets and runs [`worker/index.js`](worker/index.js) for `/api/*`. There is no `@astrojs/cloudflare` adapter.

The Worker name is `nogoodcinema-site`.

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

### Confirmation email secret

The questionnaire confirmation email is sent with the Resend HTTP API. The API key must live only as a Cloudflare Worker secret named `RESEND_API_KEY`. Do not put the key in the repository, Wrangler vars, or browser code.

After the Worker is deployed:

1. Open **Workers & Pages**.
2. Select the `nogoodcinema-site` Worker.
3. Open **Settings → Variables and Secrets**.
4. Add a **Secret** named `RESEND_API_KEY` with a Resend API key that can send from `nogoodcinema.com`.
5. Deploy that secret change if the dashboard asks.

`wrangler deploy` keeps existing Worker secrets. A later Git rebuild will not wipe `RESEND_API_KEY`. If the secret is missing, or Resend is unavailable, the questionnaire still submits through FormSubmit and the visitor still reaches the thank-you page.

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
- `/tools` — free home theatre toolkit landing page
- `/app/` — Free Cinema Toolkit static app (desktop and mobile browsers)

## Affiliate and contact notes

- Amazon AU links use tag `nogoodcinema-web-22` and are marked `(paid link)`.
- The site footer and `/gear` show: **As an Amazon Associate I earn from qualifying purchases.**
- Do not hotlink or scrape Amazon product images.
- Hello Atmos is a general Dolby Atmos reference catalogue, not an Amazon Music search tool.
- Questionnaire submissions still go to `https://formsubmit.co/sales@nogoodcinema.com`. The form pins `_url` to `https://nogoodcinema.com/consulting` so submissions from `www` are not held for a fresh FormSubmit activation. After submit, visitors land on `/consulting/thanks`.
- The site also posts the known questionnaire fields to `/api/consulting-confirmation`. That Worker route emails the visitor a confirmation from `No, Good Cinema <sales@nogoodcinema.com>` with reply-to `sales@`. The first FormSubmit delivery may ask Ash to confirm the inbox.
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
