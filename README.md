# PORTFOLIO_final

## Homepage hearts

Run `python3 api/pins.py` from the project root and open `http://127.0.0.1:8000/`.
The homepage starts at 10 likes and accepts one reversible like per page load.
The shared counter uses SQLite. Set `HEARTS_DB` to a persistent writable database path
outside the public directory when hosting the Python service. A static-only host
without `/api/hearts` keeps a separate browser-local total.

## Frontend build

The static pages use the checked-in bundles and the generated root files
`style.min.css` and `script.min.js`. Edit `style.css`, `script.js` and the
React sources under `components/projects`, then rebuild from that directory.

```sh
npm ci
node build.mjs --reuse-diagrams
```

Use `npm run build` with Chrome installed when diagram sources change. Commit
the refreshed HTML preload lists with the generated files. Only content-hashed
chunks have immutable caching. Keep previous chunks available for cached pages.

The homepage uses `assets/optimized/garden-540.mp4` and `garden-poster.webp`.
The previous encodes and full-resolution source remain local. The Latin Work
Sans subset includes punctuation and symbols up to U+25FF from U+2000, with
other scripts served from the complete font. Regenerate it with FontTools
and Brotli from the repository root.

```sh
pyftsubset assets/optimized/work-sans.woff2 --unicodes='U+0000-00FF,U+2000-25FF' --layout-features='*' --flavor=woff2 --output-file=assets/optimized/work-sans-latin.woff2
ffmpeg -i assets/sukrut-garden-hd.mp4 -vf scale=960:540:flags=lanczos -c:v libx264 -threads 4 -preset slow -crf 25 -movflags +faststart -an assets/optimized/garden-540.mp4
```
