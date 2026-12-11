# Muchless website (work in progress)

Static pages: the homepage, a work page and three case studies.

## Run it locally

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765. Add `?intro` to any URL to replay the first-visit loader.

## Pages

- `index.html` – homepage (hero with moving, draggable screens)
- `work.html` – project cards
- `kindeum.html`, `brand-guideline-portal.html`, `article-studio.html` – case studies
- `kd-recruit.html` – KD Recruit case study (draft: grey boxes and TODOs until the content arrives; not linked yet, noindex)
- `index-hero-v1.html`, `index-hero-v2.html`, `index-eraser.html` – earlier homepage versions kept for comparison
- `fonts.html` – pixel typeface test

## Scripts

- `logo.js` – header logo animation and first-visit loader
- `transitions.js` / `transitions.css` – page transitions between pages
- `screens.js` – hero screen row (drift + drag)
- `hero-fx.js` – animated dots in the hero
- `eraser.js` / `eraser.css`, `hero.js` – used by the earlier homepage versions

`export/` holds the exported logo and loader animations (MP4, GIF, animated PNG).
