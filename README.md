# Ernesto Donado — playable portfolio

Six real projects, each as an interactive level: an allergen radar, an AQI oracle,
an MCP contract diff, a job-queue simulation, a macOS gesture desk and a CI terminal.

Static HTML, CSS and vanilla JS. No build step, no dependencies, no tracking.
Progress and badges are stored in the visitor's browser.

- `index.html` — the page
- `assets/css/style.css` — design system
- `assets/js/app.js` — HUD, XP, badges, sound, hero field
- `assets/js/levels.js` — the six demos
- `assets/fonts/` — self-hosted type

Run locally: `python3 -m http.server 8000` then open http://127.0.0.1:8000
