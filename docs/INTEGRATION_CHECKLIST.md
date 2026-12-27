# Integration checklist

## Admin page (required for `/admin`)
- [ ] Set `ADMIN_PASSWORD` and connect a public Blob store in Vercel, then redeploy (see README, "Admin page").
- [ ] Optional: add a Vercel Firewall rate limit for `/api/admin/session`. The built-in limit counts per server instance.

## Forms (required)
- [ ] Provide a backend or form service that accepts `POST` JSON and replies `2xx` with `{"ok":true,"id":"…"}`.
      Payload shape: `{ kind, submittedAt, turnstileToken, ...fields }` where `kind` ∈
      `event-enquiry | community-request | reservation-request`.
      Event enquiries may include `logo: { name, type, size, dataUrl }` (≤ 5 MB).
- [ ] Set `VITE_FORMS_ENDPOINT` in `.env.local` / hosting env. Until then the site shows an honest "not connected" state.
- [ ] Rate-limit and validate server-side (never trust the client); store only what the privacy policy says.
- [ ] Treat uploaded artwork as untrusted: SVG and PDF files can contain scripts. Check the real file type, serve
      files as downloads from a separate domain, and never open them inline in an admin page.
- [ ] Send a receipt/notification to the HuskySips inbox; reply manually — nothing is auto-confirmed.
- [ ] In dev, submissions are appended to `.local/submissions.jsonl` by the Vite dev handler (git-ignored).

## Spam protection
- [x] Honeypot field + minimum fill time (2.5 s) — client side, built in.
- [ ] Optional: Cloudflare Turnstile — set `VITE_TURNSTILE_SITE_KEY`; verify the token server-side with the secret key.

## Analytics
- [ ] Either push `window.dataLayer` into your tag manager, or set `VITE_ANALYTICS_ENDPOINT` (JSON beacon).
      Events: `menu_viewed`, `popup_selected`, `reservation_started`, `reservation_completed` (request received, not a sale),
      `event_enquiry_submitted`, `community_request_submitted`,
      `saved_sip_shared`, `episode_played`. No event is ever treated as a sale.
- [ ] Update the Privacy page with the provider actually used.

## Hosting
- [x] SPA fallback: `vercel.json` serves `index.html` for every page URL, so refreshes and shared links work.
      On another host, set up the same fallback there.
- [ ] Set `VITE_SITE_URL` to the public origin (used for canonical/share links).
- [x] Security headers (CSP, `nosniff`, framing, referrer, permissions) are set in `vercel.json`; HSTS comes from Vercel.
- [ ] Once the form, analytics and video hosts are known, replace `https:` in the CSP `connect-src` and `media-src`
      with those exact hosts. A new third-party script (e.g. a tag manager) must also be added to `script-src`.
- [ ] Cache: immutable for `/assets/*` hashed files; `no-store` on form endpoints.
- [x] Video: episodes open on Instagram (links set in `/admin`), so no video hosting is needed.
- [ ] Favicon / OG image: replace `public/favicon.svg` and set an **absolute** `og:image` URL in `index.html` once the logo and a real product photo exist.

## Content & config
- [ ] Fill `src/config/site.config.ts` per `docs/LAUNCH_INFO_REQUIRED.md`; set `status: 'approved'` only after review.
- [ ] Set `flags.previewDrafts` to `false` for production (default `'dev'` already hides drafts in builds).
- [ ] Review policies (`src/content/policies.ts`) and set `reviewed: true` with `lastUpdated`.
- [ ] Verify the India map renders correctly for your audience; the boundary data follows Survey of India.

## Performance checks
- [ ] Run Lighthouse on mobile: targets LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. The hero image is sized and loads with high priority.
- [ ] Confirm the hero `<picture>` renditions exist (`npm run assets:images`) before deploying.

## Accessibility checks
- [ ] Keyboard-only pass of header, forms, map pins (Enter/Space), builder, name-on-the-can tool, `/admin`.
- [ ] Screen-reader pass: form errors announce; success/error status regions announce.
- [ ] `prefers-reduced-motion` stops all movement and still shows every section.
