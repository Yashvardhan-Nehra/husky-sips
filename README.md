# HuskySips — website

**Sip the drink. Eat the fruit.** Website for HuskySips, an early-stage Indian fruit-drink brand.

React 19 + TypeScript + Vite, plain CSS (animations included), no CSS framework.
Everything a non-developer may need to change lives in one config file and a handful of content files.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173 — drafts visible, forms post to a local dev handler
npm run build      # type-check + production build to dist/
npm run preview    # serve dist/ locally
npm test           # unit tests (vitest)
npm run assets:images   # regenerate responsive images from raw-assets/
```

Node 22+ required.

## Admin page

`/admin` lets the owner change photos, episodes (Instagram links), which fruits are available, the price and the
contact details without touching code. One-time setup in the Vercel project:

1. **Settings → Environment Variables:** add `ADMIN_PASSWORD` (at least 12 characters).
2. **Storage → Create → Blob**, with **public** access, connected to this project.
3. Redeploy.

What is saved there replaces the matching values in `site.config.ts` on the live site. Changing the password signs
everyone out. In `npm run dev` the page works without setup: the password is in `vite.config.ts` and everything is kept
in the git-ignored `.local/admin/`.

The functions behind it are in `api/` and `server/`; `src/config/content.ts` holds the rules both sides use.

## Where things live

| Need to change… | Edit |
| --- | --- |
| Photos, episodes, fruit availability, price, pack size, contact details | `/admin` (starting values in `src/config/site.config.ts`) |
| Base, list of fruits, recipes, claims, pop-ups, sales, registration, event capacity, feature flags | `src/config/site.config.ts` |
| Privacy / Terms / Pickup policy text | `src/content/policies.ts` |
| FAQs | `src/content/faqs.ts` |
| Story copy, milestones, transcripts | `src/content/story.ts` |
| Fruit and can pictures | `public/assets/play/` (see its README) + `src/components/play/Cutout.tsx` |
| Brand logo / mascot files | `public/assets/brand/` (then set `brand.logo` / `brand.mascot` in the config) |
| Colours, type, spacing | `src/styles/tokens.css` |
| Recipe / ingredient colour palettes | `src/config/palette.ts` |
| Environment (form endpoint, analytics, Turnstile, site URL) | `.env.local` (copy from `.env.example`) |

## Honesty rules (enforced by the code)

- Anything unknown is `null` or `[]` in the config and renders an honest empty state. Nothing is invented.
- Content carries a `status`. `draft` items show only in `vite dev` (or with `VITE_PREVIEW_DRAFTS=true`) and always carry a "Draft · awaiting approval" badge. A missing price or pack size reads "Contact us", never a made-up figure.
- Claims such as "No added sugar" render only when `enabled: true` **and** `approvedOn` is set.
- Preordering appears only when `flags.preorders` is on and the pop-up has stock, price, cutoff and pickup window configured. Checkout is not connected: the flow is a reservation *request* and never shows a payment success.
- Forms never pretend to send. Without `VITE_FORMS_ENDPOINT` they show an "not connected yet" state. Success appears only after a 2xx response.
- Sales totals come from verified records only (fulfilled − refunded; bulk counted once). `records: null` is reported as "not tracked", never as zero.
- Policy pages show a "draft — under business review" banner until `reviewed: true`.

## Docs

- `docs/ASSET_MANIFEST.md` — every animation layer, image and video, with sizes and what still needs supplying.
- `docs/INTEGRATION_CHECKLIST.md` — forms backend, analytics, spam protection, hosting, video hosting, fonts, map data.
- `docs/LAUNCH_INFO_REQUIRED.md` — the concise list of facts still needed.
- `docs/CONTENT_GUIDE.md` — writing rules, colour contrast table, claim rules, reduced-motion behaviour.

## Routes

`/` Home · `/menu` · `/find-us` · `/events` · `/story` · `/faqs` · `/contact` · `/privacy` · `/terms` · `/pickup-delivery-cancellation` · `/admin` (not linked, not indexed)

Single-page app: configure the host to serve `index.html` for unknown paths (see the integration checklist).
