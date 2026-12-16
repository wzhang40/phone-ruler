# Notes for Claude

This project follows https://github.com/wzhang40/workbench/blob/main/PRINCIPLES.md (the `safe-dev-principles` skill). In order of priority: safety, the core function, simplicity, portability. MIT licence. Discuss proposed directions briefly before building, and record decisions in DECISIONS.md and lessons in LESSONS.md.

## This project

- **What it is:** a one-file web page that draws a ruler and drawing tools (set square, protractor, compass, shapes and curves, fasteners), reference cards, font sizes and a range finder at true physical size on iPhone, iPad and Google Pixel screens, from a table of panel sizes.
- **Files:**
  - `index.html`: the whole tool; `DEVICES` (screens), `METRIC` and `INCH` (fasteners), `SHAPES` and `DIMS`, `CARDS`, `TOOLS` and `DRAW` (one entry per tool)
  - `CARDS.md`: every reference card item and the sources (the browser test compares it with the page)
  - `TUTORIAL.md`: how it works, with the scale formula quoted (tests check the quote)
  - `tests/page.test.mjs`: safety rules, device and fastener data consistency, README tables and limits (Node only)
  - `tests/browser.test.mjs`: detection, scale, every tool, input checks and shape formulas in simulated screens (Playwright)
  - `tests/page-check.mjs`: copied from workbench/tools/page-check at commit 062ded3 (15 December 2026)
- **Before every commit:** `npm test` passes, and `npm run test:browser` passes in every engine available. After editing the script or style block, run `node tests/page-check.mjs index.html --fix-fingerprints`.
- **Must stay true:**
  - Scale = short side of `screen` in CSS pixels / short side of the panel in mm (pixels / ppi x 25.4), times the fine adjustment.
  - Every `DEVICES`, `METRIC` and `INCH` row has a matching README row, and pixels / ppi agrees with the stated diagonal within 1.5%.
  - Every tool draws in mm times the one shared scale; number settings are clamped to the limits the README states.
  - Areas are shown only for shapes that don't cross themselves.
  - When candidates differ in width, the page asks rather than guesses.
  - The page loads nothing, sends nothing, saves nothing, and never turns text into HTML.
  - It uses nothing iPhone Lockdown Mode turns off: no WebGL, WebAssembly, web fonts, Web Audio.
  - The README's "What has been checked" table matches what has actually been run.
