# Muchless website (work in progress)

Static pages: the homepage, a work page and the case studies.

## Run it locally

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765. Add `?intro` to any URL to replay the first-visit loader.

## Pages

- `index.html` – homepage (hero with moving, draggable screens)
- `work.html` – project cards
- `kindeum.html`, `brand-guideline-portal.html`, `article-studio.html` – case studies
- `kd-recruit.html` – KD Recruit case study (screens from the Figma page "kd recruit", in `img/kr/`)
- `studio185.html` – Studio185 case study (pictures and loops in `img/s185/`, in the order of the Figma page "Case study images"; swap a file under the same name to replace it)
- `index-hero-v1.html`, `index-hero-v2.html`, `index-eraser.html` – earlier homepage versions kept for comparison
- `fonts.html` – pixel typeface test

## Scripts

- `logo.js` – header logo animation and first-visit loader
- `transitions.js` / `transitions.css` – page transitions between pages
- `screens.js` – hero screen row (drift + drag)
- `texture.js` – animated pixel texture, for any `<canvas data-texture="fill|join|wave|sides">` (homepage graphics) and behind the first-visit loader
- `hero-fx.js` – animated dots in the hero
- `eraser.js` / `eraser.css`, `hero.js` – used by the earlier homepage versions

`export/` holds the exported logo and loader animations (MP4, GIF, animated PNG).
