# PORTFOLIO_final

## Project layout

| Folder | Contents |
| --- | --- |
| `public/` | Website root, HTML pages, browser data, generated bundles, icons and search files |
| `public/assets/` | Images, fonts, media, page scripts, styles and shared chunks |
| `public/certifications/` and `public/competitions/` | Published credentials and competition records |
| `src/` | Shared JavaScript and CSS sources |
| `src/projects/` | React components, diagrams, npm dependencies and build tools |
| `api/` | Python endpoints and local development server |
| `scripts/` | Certificate import and SVG generators, run from the repository root |
| `docs/` | [Performance notes](docs/PERFORMANCE.md) |
| `local/` | Private archives, audit reports and original media excluded from Git and deployment |

Vercel serves `public/` at the site root. Keep `/public` out of browser URLs.
The local server also serves only that folder and exposes the two API routes.

## Homepage hearts

Run `python3 api/pins.py` from the project root and open `http://127.0.0.1:8000/`.
The homepage starts at 10 likes and accepts one reversible like per page load.
The shared counter uses SQLite. Set `HEARTS_DB` to a persistent writable database path
outside the public directory when hosting the Python service. A static-only host
without `/api/hearts` keeps a separate browser-local total.

## Outdoor temperature widget

Open the weather tile on localhost or HTTPS to request browser location.
The widget rounds coordinates to two decimal places before requesting data.
`api/weather.py` selects the closest [NOAA METAR](https://aviationweather.gov/data/api/)
temperature observation within 30 km from the last 90 minutes.
[Open-Meteo](https://open-meteo.com/) supplies conditions, precipitation probability
and an estimated temperature when station data is unavailable. Pune is the labeled
default when location is unavailable. The time uses the browser's time zone.
The widget refreshes every 15 minutes while open with location access.

## Frontend build

Edit `src/style.css`, `src/script.js` and the React sources under `src/projects/`.
Run these commands from the repository root to regenerate the bundles in
`public/assets/`, `public/style.min.css` and `public/script.min.js`.

```sh
cd src/projects
npm ci
node build.mjs --reuse-diagrams
```

Use `npm run build` with Chrome installed when diagram sources change. Commit
the refreshed HTML preload lists with the generated files. Only content-hashed
chunks have immutable caching. Keep previous chunks available for cached pages.

The homepage uses `public/assets/optimized/garden-540.mp4` and `garden-poster.webp`.
The previous encodes and full-resolution source remain local. The Latin Work
Sans subset includes punctuation and symbols up to U+25FF from U+2000, with
other scripts served from the complete font. Regenerate it with FontTools
and Brotli from the repository root.

```sh
pyftsubset public/assets/optimized/work-sans.woff2 --unicodes='U+0000-00FF,U+2000-25FF' --layout-features='*' --flavor=woff2 --output-file=public/assets/optimized/work-sans-latin.woff2
ffmpeg -i local/media/sukrut-garden-hd.mp4 -vf scale=960:540:flags=lanczos -c:v libx264 -threads 4 -preset slow -crf 25 -movflags +faststart -an public/assets/optimized/garden-540.mp4
```
