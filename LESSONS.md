# Lessons

- **Spec numbers from memory can be wrong; cross-check them with a second number from the same sheet.** The Pixel 10 Pro Fold's outer screen is 408 ppi, not the 422 of the Pixel 9 Pro Fold; a check that pixels / ppi gives the stated diagonal catches this kind of slip. **(general)**
- **Divide CSS pixels by millimetres of the whole screen, not by a pixel density.** Display Zoom and Android display-size settings change CSS pixels per inch but not `screen.width` / panel width.
- **Playwright's `setViewportSize` also changes `screen.width` in Chromium**, so a "page narrower than the screen" test must set `viewport` and `screen` separately when the context is created. **(general)**
- **Playwright's touch emulation reports `maxTouchPoints` = 1**, while an iPad reports 5; tests that detect iPads must set it. **(general)**
- **WebKit rounds pointer positions to whole CSS pixels**, while Chromium keeps fractions; tests that tap a computed position should tap a whole pixel. **(general)**
- **Test curves against an independent formula, not against the code's own result.** The rose curve r = R cos(n t) closes after pi when n is odd, so drawing it over 2 pi traced it twice and doubled its length; only the comparison with an exact length caught it. **(general)**
- **Plausibility ranges in data tests need checking against the standard itself.** ISO 4032's M5 nut is 0.94 d high while the others are about 0.8 d, so a "0.75 to 0.9 d" rule was wrong, not the data.
- **`touch-action: none` on a large element can trap a phone user.** When the drawing filled the screen, no swipe could scroll the page and it looked frozen. Use `pan-y` and handle `pointercancel`; and test pages taller than the screen on a phone-sized viewport. **(general)**
- **Design for the real object, not the drawing.** A screen is glass people care about and can't see through; "lay the bolt on the circle" read well but is a bad way to use a phone. Ask how a tool is physically held before writing its instructions. **(general)**

- **The physical edge of a screen is not a reference (general).** Glass reaches past the display, corners are rounded, cut-outs and curved sides hide pixels, and none of it is visible once the screen is lit. A true-scale drawing should start at a line it draws itself, inside the safe area, and say so.
