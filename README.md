# Rohit Portfolio

One-page portfolio for Rohit, who shoots and edits video (Premiere Pro, After Effects, DaVinci Resolve). Plain HTML, CSS and JavaScript, no build step.

**Design source:** the user's reference video (DVS0204, Pinterest) through the `image-to-code` skill. The reference drives the design; no second page skill was used. The software cards, mark and placeholder art are original, not copied from the reference.

## Run
`python3 -m http.server 5182` in this folder, then open http://localhost:5182 (preview entry: `rohit-portfolio`).

## Add videos, photos, personal projects and contact details
Step by step: `HOW-TO-ADD-VIDEOS.md`. Edit `js/videos.js` only. Lists: `reel`, `shoots` (filmed by Rohit), `work` (edits), `shorts`, `personal` (his own projects) and `contact`. Each slot takes a title, a link (YouTube, Vimeo or a local .mp4), one photo or a list of photos, and a poster image. `shoots` and `personal` also take a short note, and `personal` a shape (wide, tall, square). The Email button in Contact appears once `contact.email` is filled in. YouTube, Vimeo and Instagram links need a poster saved in `images/`, or the slot stays plain black; do not link to their thumbnails, because the privacy page says nothing loads from them before play. Add or remove lines to change how many show.
Local .mp4 files also play muted in the page and have a sound button. YouTube and Vimeo load only after play is pressed.

## Files
- `js/roll.js` rolling PORTFOLIO word (WebGL2)
- `js/cards.js` the 12 hero wheel cards
- `js/main.js` wheel, menu, player, photo gallery, shorts arc, scroll effects
- `js/sections.js` viewfinder, opening slices, project timeline, grade demo, personal projects desk, brief builder
- `css/style.css` all styles

## Before launch
Every `[TO CONFIRM: ...]` marker and placeholder must be replaced. Run `grep -rn "TO CONFIRM" *.html`.
