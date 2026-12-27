# Portfolio performance audit

27 December 2026 · Local static build · Before → after

The homepage transferred 38% fewer bytes on first visit. Mobile blocking time fell by roughly half. All nine desktop viewport scores reached 96 or higher. About was the only mobile page to reach both 90 and a sub-2.5 s LCP. The homepage still has the slowest mobile LCP. Mobile LCP increased for Contact and Experience even though their blocking time fell.

Lighthouse 13.9.1 ran once per route and profile per revision in headless Chrome. The tables use the last runs after the project worker and badge fixes. These are individual lab samples, sensitive to timing, randomized TV models and media buffering. Transfer is the Lighthouse total in decimal kB. TBT measures main-thread blocking during load. It cannot establish field INP.

## Mobile

| Route | Score | LCP (s) | CLS | TBT (ms) | Transfer (kB) |
|---|---:|---:|---:|---:|---:|
| index.html | 49 → 52 | 9.75 → 8.58 | 0.0150 → 0.0150 | 664 → 323 | 2499 → 1546 |
| portfolio.html | 73 → 74 | 7.89 → 7.26 | 0.0158 → 0.0158 | 58 → 33 | 2124 → 2014 |
| about.html | 94 → 96 | 2.40 → 2.25 | 0.0153 → 0.0153 | 32 → 2 | 1496 → 1403 |
| projects.html | 72 → 80 | 5.60 → 5.01 | 0.0150 → 0.0150 | 238 → 38 | 778 → 668 |
| skills.html | 68 → 83 | 5.65 → 4.43 | 0.0150 → 0.0150 | 292 → 6 | 2240 → 2010 |
| contact.html | 80 → 85 | 3.23 → 3.98 | 0.0150 → 0.0150 | 342 → 68 | 5228 → 4389 |
| certifications.html | 78 → 81 | 4.90 → 4.51 | 0.0150 → 0.0150 | 135 → 3 | 1508 → 1397 |
| participations.html | 67 → 77 | 3.56 → 3.18 | 0.0150 → 0.0150 | 570 → 360 | 2942 → 2832 |
| qualifications.html | 72 → 73 | 7.45 → 7.66 | 0.0164 → 0.0163 | 36 → 13 | 2170 → 2060 |

## Desktop viewport

| Route | Score | LCP (s) | CLS | TBT (ms) | Transfer (kB) |
|---|---:|---:|---:|---:|---:|
| index.html | 91 → 97 | 1.37 → 1.19 | 0.0000 → 0.0000 | 135 → 60 | 2499 → 1546 |
| portfolio.html | 96 → 97 | 1.42 → 1.27 | 0.0004 → 0.0004 | 0 → 0 | 2124 → 2014 |
| about.html | 96 → 96 | 1.37 → 1.37 | 0.0000 → 0.0000 | 0 → 0 | 1496 → 1403 |
| projects.html | 100 → 100 | 0.48 → 0.48 | 0.0000 → 0.0000 | 7 → 0 | 778 → 668 |
| skills.html | 98 → 99 | 1.03 → 0.87 | 0.0000 → 0.0000 | 30 → 0 | 2240 → 2010 |
| contact.html | 99 → 99 | 0.91 → 0.81 | 0.0000 → 0.0000 | 0 → 0 | 5686 → 5044 |
| certifications.html | 99 → 99 | 0.95 → 0.93 | 0.0000 → 0.0000 | 2 → 0 | 1508 → 1397 |
| participations.html | 98 → 100 | 0.92 → 0.46 | 0.0000 → 0.0000 | 15 → 0 | 2942 → 2832 |
| qualifications.html | 97 → 99 | 1.30 → 0.99 | 0.0008 → 0.0008 | 0 → 0 | 2170 → 2060 |

## What changed

- Home now prepares the 3D badge during the TV zoom, with a fallback for skipped intros. This defers the second Three.js load until entry. The smaller, prioritized poster went from 134 to 69 kB. The 17.73 MB original video was already served as a 6.76 MB encode. A new 3.85 MB H.264 copy preserves 960×540 resolution, frame count and duration. SSIM versus a downscaled source measured 0.9852 compared with 0.9904 previously. This is lossy. The original and earlier copies remain on disk. The video starts after entry, so its file savings are separate from the first-visit transfer improvement.
- The record player starts with a thumbnail. It prepares full artwork on demand, pauses hidden CSS animations and avoids frequent timer updates while collapsed. The game defers ticket code until opening.
- The badge wall shares WebGL programs and buffers across stickers and frees them when the last layer unmounts. Render density is capped, which may soften fine edges on high-density screens. The banner poster has higher loading priority.
- Masked headings cache layout dimensions. Cursor effects ignore offscreen input. The lanyard and rotating text suspend when hidden. Matter.js skips unchanged transforms and avoids drawing between simulation steps. The gallery memoizes its glitch background. Skills renders its video heading directly in HTML.
- Existing esbuild tooling produces minified shared JS and CSS. The page and cover worker use a Work Sans subset, with the full font available for other scripts on the page. Vercel cache rules extend one-day caching to vendor assets and fonts. Hashed chunks keep their one-year immutable policy. No runtime packages were added.

## Verification and limitations

- Chrome DevTools Protocol captured separate traces of all routes at 1440×900 and 390×844 with cache disabled. Mobile traces used 4× CPU slowdown. The navigation test took a screenshot 2.2 seconds after DOMContentLoaded, requested a midpoint scroll and captured another 700 ms. On the desktop badge page, aggregate renderer FunctionCall time went from 2,861 to 1,264 ms. Mobile went from 2,288 to 1,937 ms. These are sums within the recording, not frame times.
- Lighthouse simulated mobile at 150 ms RTT, 1,638 Kbps and 4× CPU slowdown. Desktop used a 1440×900 viewport, 40 ms RTT, 10,240 Kbps and 1× CPU. Lighthouse retained its Android user agent in the desktop profile. Separate Chrome desktop traces used the desktop browser. Tests used a local uncompressed HTTP server. No production CDN, compression headers, real devices, live hearts API, GPU counters, heap retention or real-user INP were verified. Contact redirects to the home contact dialog, which Lighthouse flagged as a redirect.
- Side-by-side screenshots showed consistent layouts at both widths. TV choices, animation phases, stickers and physics positions vary. A separate three-second post-entry sample recorded about 60 requestAnimationFrame callbacks per second before and after at both widths. This does not measure presented GPU frames or guarantee sustained 60 FPS.
- Automated checks exercised the intro and Escape fallback, lanyard mount, name video, widget expansion, record controls, game and bot moves, scorecard and new round, project search and diagram zoom, all 11 experience entries, skills and certification folders, previews, portfolio folders and contact dialogs. All passed. Sticker previews worked after resizing from 1440 to 390 to 1200 px. Coverage was selective. Local audio imports, all drag gestures, external links and every terminal command were not exhaustively tested.

## Remaining work

The TV bundle still costs about 802 kB uncompressed. The lanyard cost moves to entry and can compete with the zoom on slow connections. The badge wall and garden still have the highest mobile TBT. The contact redirect loads the underlying home scene, and Experience depends on React rendering folder content. Prioritize measuring those paths on the compressed deployment and collecting field INP before making further changes to the animation sequence.

The local evidence archive (`local/performance-results/audit.zip`) includes Lighthouse JSON, comparison screenshots, test logs and measurement scripts. The archive is excluded from Git and Vercel deployment. Build instructions are in README.md.
