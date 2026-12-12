# Dr. Mohamed Medhat — Cardiology website

A bilingual (Arabic RTL by default, English LTR) personal website for Dr. Mohamed Medhat,
Lecturer of Cardiovascular Medicine & Intervention at Beni Suef University Hospital.

Static site: plain HTML, CSS and JavaScript. GSAP, ScrollTrigger and Lenis are bundled in `assets/vendor/`.
There is no build step: what is in this repository is exactly what visitors get.

## Project files

| File / folder | What it holds |
| --- | --- |
| `index.html` | All page content and the Arabic text (sections, links, phone, address, reels) |
| `style.css` | The whole design: colours, fonts, layout, the dark theme, responsive rules |
| `script.js` | Animations, language switch, dark mode, reels player, the English text (`EN` dictionary) |
| `assets/images/` | Doctor photos (AVIF / WebP / JPG in 3 sizes) and the social-share image |
| `assets/icons/favicon.svg` | Browser tab icon |
| `assets/vendor/` | Local copies of GSAP 3.15.1, ScrollTrigger and Lenis 1.3.30 (no CDN dependency) |
| `.vercelignore` | Working files Vercel should not publish |
| `BUILD-PLAN.md` | Design plan, research notes and the list of verified facts |
| `start-local.bat` | Opens the site locally on Windows (double-click) |

## Editing common things

- **Arabic text:** edit it directly in `index.html`. Each translatable element has a `data-i18n="key"`.
- **English text:** edit the same `key` inside the `EN` object near the top of `script.js`.
- **Add a reel:** copy one `<article class="reel-card" data-reel="VIDEO_ID">…</article>` block in
  `index.html`, change `data-reel`, the image `src` (`https://i.ytimg.com/vi/VIDEO_ID/oar2.jpg`),
  the title and its `data-i18n` key, then add the English title to `EN` in `script.js`.
  The video ID is the part after `/shorts/` in the YouTube link.
- **Remove a reel or section:** delete its block in `index.html` (and its nav link if it has one).
- **Phone / WhatsApp:** search `index.html` for `201023507999` and `01023507999`.
- **Colours:** the tokens at the top of `style.css` (`:root` for the red theme,
  `html[data-theme="dark"]` for the dark theme).
- **Photos:** replace the files in `assets/images/doctor/` keeping the same names and sizes.

Only publish facts the doctor has confirmed (see `BUILD-PLAN.md`).

## Run it locally

YouTube videos only play when the page is served from a web address, not opened as a file.

- Windows: double-click `start-local.bat` (needs Python), or run
  `python -m http.server 5510` in this folder and open <http://127.0.0.1:5510>.

## Publish an update

The site is hosted on **Vercel**, connected to this GitHub repository. Every push to `main`
is published automatically within about a minute, at the same address, so the link you share
never changes. Small edits can also be made directly on github.com
(open a file, click the pencil icon, then *Commit changes*), which triggers the same deployment.
