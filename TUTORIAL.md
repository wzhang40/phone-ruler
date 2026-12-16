# How the Phone Ruler works

This explains the page step by step, so you can check it and change it. All code is in `index.html`.

## 1. The problem: a CSS pixel has no fixed size

Web pages measure in CSS pixels. The CSS standard ([CSS Values and Units, section 6.2](https://www.w3.org/TR/css-values-4/#absolute-lengths)) says 1 inch = 96 CSS pixels, but on phones and tablets that is only nominal: a "1 inch" CSS line is rarely an inch long. No browser tells a page the real size of a pixel.

## 2. The idea: the spec sheet knows the screen's width

Every phone's spec sheet gives the panel's resolution and its pixels per inch (ppi). For example, iPhone 16 Pro: 1206 x 2622 pixels at 460 ppi. So the short side is

    1206 / 460 x 25.4 = 66.59 mm

In the page:

```js
function shortSideMm(d) { return d.px[0] / d.ppi * MM_PER_INCH; }
```

The browser reports the whole screen's size in CSS pixels as `screen.width` and `screen.height`. On that iPhone, the short side is 402 CSS pixels. So one millimetre is 402 / 66.59 = 6.037 CSS pixels:

```js
const base = state.device >= 0 ? screenShortCss() / shortSideMm(DEVICES[state.device]) : CSS_PX_PER_MM;
```

Why the short side: iOS always reports the portrait numbers, and Android swaps them when you turn the phone. The smaller one is the short side either way.

Why this survives settings: Android's display size and resolution settings, and iPhone's Display Zoom, change how many CSS pixels the screen has, but `screen.width` changes with them, while the panel's millimetres stay fixed. The ratio still holds.

## 3. Recognising the device

`detect()` returns a list of candidate displays and a sentence saying how it decided.

- **iPhone or iPad** is read from the user agent. iPad Safari says "Macintosh" by default, so a Mac-like user agent with more than one touch point counts as an iPad. The page then looks for table entries whose CSS size (`pt`) and rounded `devicePixelRatio` (`dpr`) match exactly.
- Three sizes are also produced by Display Zoom on larger iPhones (`ZOOM_SIZES`). For those, the larger phones with the same shape are added to the list.
- If nothing matches exactly, phones with the same shape (within 2%) and pixel ratio are listed.
- **Pixel** phones are found by model name from `navigator.userAgentData.getHighEntropyValues(['model'])` (User-Agent Client Hints, [WICG spec](https://wicg.github.io/ua-client-hints/)). A foldable has two entries; the one whose shape is closest to the screen's is used.

If every candidate has the same width (within 0.05 mm), the device is known. Otherwise the person chooses, with the candidates listed first.

## 4. Drawing

The ruler is a `<canvas>` as wide as the page and 20 mm tall. It is drawn at the screen's real pixel count (`devicePixelRatio`), so lines are sharp. Ticks are every millimetre (longer at 5 and 10) or every 1/16 inch (longer at 1/8, 1/4, 1/2 and 1). Tapping sets a red mark, and the reading below gives its distance from the 0 line.

The bank card outline is 85.60 x 53.98 mm (ISO/IEC 7810 ID-1). It lies along the ruler when it fits across the page, otherwise upright.

## 5. The other tools

Every tool draws in millimetres and multiplies by the same scale `k` (CSS pixels per mm) as the ruler. The tools are in `TOOLS` (their settings) and `DRAW` (their drawing), one entry each.

- **Settings** are described as lists such as `['r', 'Radius', 'len', 0.5, 400, 25]`: name, label, kind, minimum, maximum, default. Lengths are kept in mm and shown in the chosen unit. A typed value outside the limits is clamped; text that is not a number is ignored, so the last good value stays.
- **Set square:** the right angle is at the top-left corner of the page. For 30-60-90 the short leg is `L x tan 30 degrees`.
- **Protractor:** the centre is at the bottom middle. A tap at (x, y) gives the angle `atan2(cy - y, x - cx)`, limited to 0..180 degrees.
- **Shapes and curves** (`SHAPES`): each shape's `params` are the one true description of it. Other common descriptions are listed in `reps`: each names its fields, `from` works them out of the params and `to` works the params back out. Editing a field calls `editRep`, which keeps that description's other fields, recomputes the params, clamps them to their limits and applies `fix` (such as b <= a). The input fields hold no values of their own; they read and write the params, so every description shows the same shape. `formula` gives the equations, `also` the values of every description, and each label ends with its symbol, which the tests check against the formula. The clothoid's x and y are Fresnel integrals with no closed form, so `make` adds them up in 2000 steps with Simpson's rule (the tests compare the end point with a 200,000-step sum). A catenary given by span and sag has no closed form for a, so `catenaryA` finds it by halving an interval 200 times. Each `make` returns points in mm around (0, 0). Length is the sum of the straight pieces between points; area uses the shoelace formula (half the sum of `x1 y2 - x2 y1`), which is only right for curves that don't cross themselves, so the Lissajous and rose curves show length only. `shapeBox` finds the box around everything drawn (curve, dashed guides, dimension lines and their labels, measured with `measureText`); the shape is centred on it until tapped, and the drawing is made tall enough for it. The tests compare the results with exact formulas: for example an ellipse's perimeter with Ramanujan's approximation (good to better than 1 part in a million for these sizes) and a spiral's length with its integral.
- **Curves from geometry:** the parabola is `y = x^2 / (4 f)` with its focus at height `f`; the hyperbola is drawn as `x = a cosh u, y = b sinh u` (and its mirror); the involute of a circle is the path of a taut string unwound from it, `x = r (cos t + t sin t), y = r (sin t - t cos t)`; the evolute of an ellipse (its centres of curvature) is `x = (a^2 - b^2)/a cos^3 t, y = (b^2 - a^2)/b sin^3 t`; the cycloid is the path of a point on a rolling circle, `x = r (t - sin t), y = r (1 - cos t)`; the catenary is a hanging chain, `y = a cosh(x / a)`. Extra lines (asymptotes, base circle, ellipse, rolling line) are dashed.
- **Touch:** the drawing has `touch-action: pan-y`, so the browser scrolls on an up-and-down swipe and sends `pointercancel`; the page then puts the mark back where it was. With `none`, a drawing taller than the screen left no place to swipe, and the page looked frozen.
- **The 0 line and margins:** the glass edge is not a reference: the display sits inside a border, its corners are rounded, cameras cut into it, and on some models its sides curve. So `frame()` reads the safe area from CSS `env(safe-area-inset-left/right)` (through an empty `#safe` element), adds `EDGE_MM` (5 mm, or `CURVED_EDGE_MM` = 8 mm for devices marked `curved`) on each side, and moves the drawing origin there. The grey margins outside it hold no marks, and drawing is clipped to the frame. Taps subtract the same offset. The scale itself does not change.
- **Using the tools on glass:** things are gently placed on the screen or held just above it. An object at height `h` above the screen, seen from `E` away, looks `E / (E - h)` times bigger, about 1% for 3 mm at 30 cm. The pitch comb's teeth end exactly at the 0 line (`x = 0` in the frame), so a bolt laid gently along them lines up.
- **Fasteners** (`METRIC`, `INCH`): sizes from the standards listed in the README. A nut's corners are `s x 2 / sqrt 3` across. The dashed circle in the nut is the thread's minor diameter, `d - 1.0825 p` (ISO 724). The pitch comb draws 60-degree teeth `p` apart, `p x sqrt 3 / 2` deep.

- **Reference cards** (`CARDS`): each card is a list of groups, and each group a list of items such as `cell('AA', 14.5, 50.5, ...)` (a round part `rod` with an end view, a circle, and below it a side view of two lines `d` apart, `len` long after the circle) or `rect(...)`. `cardLayout` places them left to right, wrapping at the page width; a tap finds the item under the finger and shows its description. Some sizes are worked out from definitions rather than typed in: AWG wire `0.127 x 92^((36 - n) / 39)` mm, US ring sizes `(0.458 + 0.032 n)` inches, metric tap drills `d - p`.
- **Font sizes:** a point is 1/72 inch, so a font size of `pt` is drawn `pt / 72 x 25.4 x k` CSS pixels tall (the font's em box).
- **Range finder:** the eye, the screen and the object form two similar triangles. An object H tall at distance D looks s tall on a screen L from the eye, with `s / L = H / D`, so `s = H x L / D`. `rangeSetup` picks the distances (evenly spaced from the nearest to the farthest) and `drawRange` draws a bar `s` tall for each, on a common base line, so the distance is read by matching rather than worked out. The dashed curve is the same formula for every distance in between, and a tap converts its position back to a distance. Without a typed eye distance, L is taken as `EYE_PER_HEIGHT` (0.36) times the user's height: with the arm straight, eye to hand is roughly that share of body height, a rough rule that is stated as such.

## 6. How to verify it yourself

1. Hold a real ruler or a bank card flat just above the screen (or place it gently on it), lined up with the drawn 0 line, and look straight down. The marks should line up to within about 0.3 mm over the width of a phone (plus about 1% for every 3 mm of height, with your eye 30 cm away).
2. Read the "Screen data" line and compare the pixels and ppi with your device's spec page.
3. Run the tests (see README). `tests/page.test.mjs` cross-checks each row's pixels, ppi and stated diagonal.

## 7. How to change it

- **Add a device:** add an entry to `DEVICES` with `px` (short, long), `ppi`, `diag` and either `pt` and `dpr` (Apple) or `model` (exactly as Chrome reports it, for Android). Add the README row. Run the tests.
- **Add a shape:** add an entry to `SHAPES` with a label, its settings and a `make` function; add a test that compares its length or area with a formula.
- **Change the look:** edit the `<style>` block, then run `node tests/page-check.mjs index.html --fix-fingerprints` so the security policy allows the new style.
