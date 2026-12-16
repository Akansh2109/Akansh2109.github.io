# Akansh Shrivastava — portfolio

Static site with no build step and no dependencies: `index.html`, `css/style.css`, `js/main.js`, `assets/`.
Fonts load from Google Fonts (Bricolage Grotesque, Inter, JetBrains Mono, Reenie Beanie).

## Run locally
Any static server works. Opening `index.html` straight from the disk also works, but the
number-portrait effect in the hero needs a server (the browser blocks reading pixels from `file://`),
so without one the real photo shows instead.

## Deploy
Drag the `site` folder onto Netlify Drop, or push it to GitHub Pages / Vercel / Cloudflare Pages.

## Adding photos
1. Put the file in `assets/img/` (keep the long edge around 1400–1800 px).
2. **Photography gallery** — in `js/main.js`, edit the `PHOTOS` array. Replace an `{ empty: '…' }`
   entry with `{ src: 'assets/img/your-photo.jpg', cap: 'Short caption', w: 1200, h: 1600 }`.
3. **Cricket** — in `index.html`, replace a `<div class="slot">…</div>` inside `.cr-slots` with
   `<div class="slot" style="--r:-3deg"><img src="assets/img/cricket-1.jpg" alt="…" style="width:100%;height:100%;object-fit:cover;border-radius:18px"></div>`.
4. **Playground peeks** — in `js/main.js`, add `img: 'assets/img/…'` to any item in `ITEMS`
   (e.g. the coffee cup or boarding pass) to show a photo when it's clicked.
5. **Projects** — text for the "View project" pop-ups lives in the `PROJ` array in `js/main.js`.

After editing CSS/JS, bump the `?v=` number on the two links in `index.html` so browsers fetch the new file.

## Notes
- All figures in the process demo, skills visuals and project cards are labelled sample data.
- `assets/Akansh_Shrivastava_CV.pdf` is the downloadable resume. It includes a phone number and date of birth.

## Image credits

- `assets/img/badminton.jpg`: "Badminton-1428046.jpg" from Wikimedia Commons, released under CC0 (public domain).
