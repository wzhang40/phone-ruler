# Lessons

- **Spec numbers from memory can be wrong; cross-check them with a second number from the same sheet.** The Pixel 10 Pro Fold's outer screen is 408 ppi, not the 422 of the Pixel 9 Pro Fold; a check that pixels / ppi gives the stated diagonal catches this kind of slip. **(general)**
- **Divide CSS pixels by millimetres of the whole screen, not by a pixel density.** Display Zoom and Android display-size settings change CSS pixels per inch but not `screen.width` / panel width.
- **Playwright's `setViewportSize` also changes `screen.width` in Chromium**, so a "page narrower than the screen" test must set `viewport` and `screen` separately when the context is created. **(general)**
- **Playwright's touch emulation reports `maxTouchPoints` = 1**, while an iPad reports 5; tests that detect iPads must set it. **(general)**
- **WebKit rounds pointer positions to whole CSS pixels**, while Chromium keeps fractions; tests that tap a computed position should tap a whole pixel. **(general)**
