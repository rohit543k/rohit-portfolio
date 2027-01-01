# Rohit Portfolio

Focused one-page video portfolio for Rohit — highlighting his work and end-to-end process from **shoot → edit & motion → color grade** (Premiere Pro, After Effects, DaVinci Resolve).

Plain HTML, CSS, and JavaScript — no build step required.

## Structure
- **Hero:** Clean headline (`Shoot. Edit. Grade.`), portrait, and workflow strip
- **Selected Work:** Showcases real videos from `js/videos.js` with muted looping previews and a full-screen lightbox player (items with empty `url` are skipped automatically)
- **Shoot to Grade:** 3-step breakdown (Shoot, Edit & Motion, Color Grade) + interactive Flat vs. Graded comparison slider and color wheel
- **About:** Concise end-to-end bio and tool list
- **Contact:** Clickable contact buttons (once filled in `js/videos.js`) and a quick project message builder

## Update Videos & Contact Details
Edit `js/videos.js` only:
- Add or update entries inside `window.ROHIT_VIDEOS.work`
- Fill in `contact.email`, `contact.phone`, and `contact.instagram` to display direct links and enable the Email button

## Local Preview
`python3 -m http.server 5182` in this folder, then open `http://localhost:5182`.
