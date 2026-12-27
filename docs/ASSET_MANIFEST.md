# Asset manifest

## 1. Fruit and can pictures

Transparent WebP files in `public/assets/play/`; its README lists where each one comes from. The nine fruits and the can
also have a photo slot in `/admin`.

## 2. Reference artwork (supplied, illustrative)

Source PNGs (1086 × 1448) in `raw-assets/images/`, renditions in `public/assets/reference/` via `npm run assets:images`.
These are AI/3D composites. The Terms page says that some product images are design references. They must never stand in for
product photos, hygiene evidence, customer reactions or facilities.

| File | Used on |
| --- | --- |
| `play/can`, `play/can-tilt` and the fruit cut-outs | Home hero, drink band, events; see `public/assets/play/README.md` |
| `pedestal` | Link preview when the site is shared |
| `impossible-angle` | Story hero |
| `sage-splash` | Clear can on the events page and home (`play/can-clear`) |
| `kiwi-citrus-splash`, `levitating`, `golden-splash`, `watermelon-splash` | available as pictures, currently unused |

Not used on purpose: "pops out over an Indian street" and "anamorphic billboard" (imply advertising deployments that have not happened).

## 3. Brand

| File | Status |
| --- | --- |
| Puppy logo (existing, unchanged lettering) | supplied — `public/assets/brand/huskysips-logo.png` (background removed, 512px) |
| Mascot cut-out (puppy only, transparent) | supplied — `public/assets/brand/huskysips-mascot.png`, a head-only crop of the logo artwork |
| Favicon from the logo mark | supplied — `public/favicon.png` + `public/apple-touch-icon.png`, cropped from the logo |
| Fonts | self-hosted: Fredoka (display), Nunito (body) — `public/fonts/`, OFL |

## 4. Video

| Episode | Master used | Web file | Poster |
| --- | --- | --- | --- |
| 1 | `HuskySips_Episode_01_Final_Revised.mp4` (latest by date) | `public/media/episode-01-540p.mp4` (54 MB) | `episode-01-poster` (faceless) |
| 2 | `HuskySips_EP2_SoftVoice_MovingHusky_HD.mp4` (per README: latest) | `public/media/episode-02-540p.mp4` (48 MB) | `episode-02-poster` |

Captions are burned in; transcripts from the SRT files are shown as text. Video loads only on click (`preload="metadata"` after play).
**Confirm which cut is approved** and host the files on a CDN/video platform (see integration checklist) — the 540p files are still heavy for mobile.

## 5. Map

`src/data/india-map.ts` — India outline from DataMeet (`Country/india-soi.geojson`, Survey of India boundaries), CC BY 4.0, simplified
to 2.3 k points (27 KB). Regenerate with `npm run assets:map` after dropping a new GeoJSON in `raw-assets/map/`.
Attribution is printed under the map.
