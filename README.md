# Algorithms in Motion

A walkthrough-first algorithms book. Every algorithm runs step by step beside its explanation, with
predict-then-check cards, quizzes, and Python that runs in the browser.

Site: https://chelseatroy.github.io/algorithms-in-motion/

- `docs/` is the site. GitHub Pages builds it with Jekyll on every push to `main` (`.github/workflows/pages.yml`).
- Preview locally: `cd docs && python3 -m http.server 8765`, then open http://localhost:8765/.
- `tools/shoot.mjs` takes screenshots, and `tools/pycheck.mjs` runs every Python cell. Both need Playwright.
