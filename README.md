# Phone Ruler

A ruler and drawing tools at true physical size on iPhone, iPad and Google Pixel screens. One self-contained HTML file: no downloads, no storage, no network.

## Tools

All tools share the screen scale (below) and the unit (mm, cm or inch).

- **Ruler:** along the width of the screen (parallel to the address bar), from a drawn 0 line just inside the display. Tap to read a distance.
- **Set square:** a 45-45-90 or 30-60-90 triangle with its right angle at the 0 line, with ticks on both legs. Long leg 10 to 400 mm.
- **Protractor:** a half circle with a mark every degree, as large as the page allows. Hold a part just above the screen with its corner over the centre mark and tap where its other side points; it reads the angle both ways round.
- **Compass:** a circle described by its radius r (0.5 to 400 mm), diameter d, circumference C or area A, whichever you choose to type; the others follow (d = 2r, C = 2pir, A = pir^2, shown on the drawing). It starts at r = 20 mm, which fits every screen listed. Tap to move the centre. Optional 10 mm grid.
- **Shapes and curves:** regular polygon, rectangle with rounded corners, ellipse, parabola (with its focus), hyperbola (both branches and asymptotes), star, Archimedean spiral (a tightly wound coil of tape or sheet follows it, with the gap g equal to the thickness), logarithmic spiral, golden spiral, clothoid (Euler spiral, the easement curve of roads and railways), involute of a circle, evolute of an ellipse, cycloid, catenary, sine wave, Lissajous curve, rose curve and superellipse, with typed sizes. Each shows its formula at the top of the drawing, in the same symbols as its input fields and the labels on the drawing. Where a shape has several common descriptions, a "Described by" menu picks one: a polygon by corner radius R, inner radius r or side s; a rectangle by w and h or by diagonal d and ratio w/h; an ellipse or hyperbola by a and b, a and eccentricity e, or a and focal distance c (foci F are marked); a parabola by focal length f or by width and depth h (a dish); an Archimedean spiral by gap g or outer radius R; a logarithmic spiral by growth rate b, growth per turn G, pitch angle psi or outer radius R; a golden spiral by turns N or outer radius R; a clothoid by A and length L, end radius R and L, or A and R (up to two turns); an involute by turns N or end radius R; a cycloid by rolling radius r, arch width W or arch height H; a catenary by a or by span S and sag d (a hanging chain); a sine wave by cycles N or length l. All descriptions are of one shape, so changing a number in one keeps the others consistent, and the reading lists every description's values. An ellipse keeps a >= b (a is the semi-major axis, across the screen). The starting sizes fit across the narrowest screen listed (40 mm or less, labels included), and the shape starts centred. Each shows its sizes on the drawing as labelled dimension lines (R, a, b, f and so on; a switch hides them) and its length (or perimeter and area, for shapes that don't cross themselves). Tap to move it. Optional 10 mm grid.
- **Nuts, bolts and washers:** metric sizes M1.6 to M36 (hex nuts, hex bolt heads, washers, socket head cap screws, top and side views) and inch UNC sizes 1/4" to 1" (hex nuts), plus a size gauge (a circle per thread diameter, to identify a bolt by holding its end just above them) and a thread pitch comb down the 0 line, so a bolt can be laid gently along its teeth.
- **Reference cards**, each item drawn at true size in rows; round parts (drills, wires, pipes, batteries, coins) show their end, a circle, with their side view below it: two parallel lines as far apart as the diameter, ending in a cross line at the full length or thickness for batteries and coins. Tap an item to read its size (all items and sources are in [CARDS.md](CARDS.md)):
  - **Drills and taps:** metric drills 1 to 13 mm, inch drills 1/16" to 1/2", tap drills for metric coarse and UNC threads.
  - **Wire gauges:** AWG 0 to 30, metric cross-sections 0.5 to 25 sq mm.
  - **Coins:** US and euro.
  - **Paper, cards and photos:** bank and business cards, passport photos, photo prints, sticky notes, A3 to A7, Letter, Legal, index cards.
  - **Batteries:** AAAA, AAA, AA, N, C, D, CR2, CR123A; lithium-ion 14500, 16340, 18650, 21700, 26650; 13 coin and button cells; 9 V.
  - **Rings and beads:** US ring sizes 3 to 13 (with ISO sizes), beads 2 to 14 mm.
  - **Electronics:** SMD chip sizes 0201 to 2512, pin pitches 0.5 to 2.54 mm, the resistor colour code (colours only, not to scale).
  - **Pipes and tubes:** steel pipe NPS 1/8 to 2, US and metric copper tube.
- **Font sizes:** sample text from 6 to 72 pt at true size, with a bar showing each point size.
- **Range finder:** a card like the printed ones, to tell how far away something of known height is without any sums. Choose a common object (adult person, car, SUV or van, door, shipping container, basketball rim, building storey, utility pole) whose height is printed, or type a height. For each of a row of distances (10 bars from 20 to 200 m for a person; the nearest and farthest distance, 1 to 100,000 m, and the number of bars, 2 to 20, can be typed) a bar is drawn as tall as the object looks from there, with a 1/x curve through their tops. Hold the phone with your arm straight, find the bar that matches the object, and read the distance under it; tap between bars for any distance in between. The eye-to-screen distance is typed (100 to 1500 mm) or, if not, taken as 0.36 times your height (1000 to 2300 mm). Instructions are on the page.

**Live page:** https://wzhang40.github.io/phone-ruler/

## Using it on glass

A phone screen is fragile glass, you can't see through it, and it should stay clean. The same sheet of glass also covers the cameras, sensors and a border around the display, and on some models its sides curve away. So:

- **Hold things just above the screen and look straight down.** Looking at an angle shifts them. Height makes them look bigger: with your eye 30 cm away, every 3 mm above the glass adds about 1% (the size grows by eye distance / (eye distance - height)).
- **Or gently place a clean, light object on the screen,** with nothing sharp or gritty, and line its end up with the drawn 0 line, not with the edge of the glass. The 0 line sits 5 mm inside the display's safe area (8 mm on the Pixel 6 Pro and 7 Pro, whose sides curve), so the scale stays on the flat part of the glass, clear of rounded corners and cut-outs. The grey strips outside it hold no marks.
- **The range finder never needs contact:** you compare a distant object with the bars on the screen.
- **Tap or drag with a clean finger,** never a tool, to set marks.

## How to use it

1. Open the page. It tries to recognise the device and says how it decided.
2. If it can't tell, or guesses wrong, choose your device from the list.
3. Choose a tool and mm, cm or inch.
4. Check the scale once: open "Screen scale", tick the bank card box and hold a real bank card (85.60 x 53.98 mm, ISO/IEC 7810 ID-1) flat just above the outline (or place it gently on it), lined up with the 0 line, or hold a real ruler just above the ruler. If it is off, use the fine adjustment.

## How it works, in one paragraph

Browsers don't say how big a pixel is. But each device's spec sheet gives its panel's pixels and pixels per inch, so the panel's width in millimetres is `pixels / ppi x 25.4`. The browser does say how many CSS pixels wide the whole screen is (`screen.width`). Dividing one by the other gives CSS pixels per millimetre, and the ruler is drawn with that. Because both numbers describe the same whole screen, it stays right when Android's display size or resolution settings, or iPhone's Display Zoom, change the CSS pixel count. See [TUTORIAL.md](TUTORIAL.md) for the details.

## How it recognises the device

- **iPhone and iPad:** Safari doesn't give the model, so the page compares the screen size in CSS pixels and the pixel ratio with the table below. Most sizes belong to one panel size, so the answer is certain. Some sizes are shared by panels of different widths (for example 375 x 812 at 3x is an iPhone 11 Pro, a 12 mini or 13 mini, or a larger iPhone with Display Zoom on); then it asks.
- **Google Pixel:** Chrome and other Chromium browsers give the model name through User-Agent Client Hints, which stay on the device. For a foldable, the page picks the inner or outer screen by its shape. Firefox on Android doesn't give the model, so there you choose it.
- **Anything else:** the page uses the CSS standard's nominal 96 pixels per inch, which is not true size on most screens, and says so. Use the fine adjustment with a real ruler.

## Limits

- **Only the devices below.** They are the models that run iOS 27, iPadOS 27 and Android 17 as of December 2026. Other devices work only by fine adjustment against a real ruler.
- **Browser zoom must be 100%, and no pinch zoom.** The page warns when the page is pinch-zoomed or narrower than the screen (browser zoom, split view, Stage Manager), but it can't always tell zoom from a narrow window.
- **Accuracy:** the spec sheets round pixels per inch to a whole number, so the panel width is known to about 0.1%; `screen.width` is a whole number of CSS pixels, which on Android adds up to about 0.3%. Over 60 mm that is under 0.3 mm. These are expected values, not measurements; see "What has been checked".
- **Fine adjustment:** 90% to 110%. It is not saved; it resets when the page is reloaded. Tool settings are not saved either.
- **Touching the drawing:** a tap or a sideways drag moves the mark, centre or arm; an up-and-down swipe scrolls the page instead.
- **Catenary half span is limited to 20 times a** (beyond that the curve is millions of times taller than the screen).
- **Range finder accuracy:** about 10 to 20%. It depends on the object's real height (people, cars and poles vary) and on the eye-to-screen distance; 10% error in either gives about 10% error in the distance. The estimate from your height (0.36 times it, with your arm straight) is a rough rule from typical body proportions and can be 10% off for one person; measuring it is better. Bars taller than 150 mm are cut off (the page says so).
- **Reference card sizes are nominal** (see [CARDS.md](CARDS.md)); real coins, batteries and wires vary slightly, and stranded wire is wider than the solid conductor shown.
- **Drawings are limited by the screen.** A shape larger than the page is cut off; a set square longer than the screen is wider than the page (the page says so).
- **Fastener sizes are nominal** (the basic or maximum size in the standard), not measured parts. Real parts vary within the standard's tolerances, usually by less than 0.5 mm, and other standards (such as DIN 934 nuts, with 17 mm across flats for M10 where ISO 4032 has 16 mm) differ.
- **Curve lengths and areas are computed from 2,000 or more points along the curve,** and checked against exact formulas in the tests (to 0.01% or better).
- **Every scale starts at a drawn 0 line,** 5 mm inside the display's safe area, or 8 mm on the curved-edge Pixel 6 Pro and 7 Pro (an estimate of the curved strip, not a published figure). Rounded corners, cut-outs and curved glass lie outside it, so they shift nothing. The drawing width is the display width minus both margins.

## Device data

The width in the last column is the panel's short side, `pixels / ppi x 25.4`. Sources: Apple's technical specifications pages (apple.com/iphone/compare and each model's support.apple.com specs page), Google Store specs pages (store.google.com) and, for which models run the latest systems, Apple's and Google's announcements as reported by MacRumors and PhoneArena. The test suite checks each row: pixels, ppi and the separately stated diagonal must agree within 1.5%. The CSS sizes for the iPhone Duo and the iPad mini (A20 Pro) come from secondary listings and have not been seen on a real device.

| Display | Pixels | ppi | Width (mm) |
| --- | --- | --- | --- |
| iPhone SE (2nd and 3rd generation) | 750 x 1334 | 326 | 58.44 |
| iPhone 11 | 828 x 1792 | 326 | 64.51 |
| iPhone 11 Pro | 1125 x 2436 | 458 | 62.39 |
| iPhone 11 Pro Max | 1242 x 2688 | 458 | 68.88 |
| iPhone 12 mini, 13 mini | 1080 x 2340 | 476 | 57.63 |
| iPhone 12, 12 Pro, 13, 13 Pro, 14, 16e, 17e | 1170 x 2532 | 460 | 64.60 |
| iPhone 12 Pro Max, 13 Pro Max, 14 Plus | 1284 x 2778 | 458 | 71.21 |
| iPhone 14 Pro, 15, 15 Pro, 16 | 1179 x 2556 | 460 | 65.10 |
| iPhone 14 Pro Max, 15 Plus, 15 Pro Max, 16 Plus | 1290 x 2796 | 460 | 71.23 |
| iPhone 16 Pro, 17, 17 Pro, 18 Pro | 1206 x 2622 | 460 | 66.59 |
| iPhone 16 Pro Max, 17 Pro Max, 18 Pro Max | 1320 x 2868 | 460 | 72.89 |
| iPhone Air | 1260 x 2736 | 460 | 69.57 |
| iPhone Duo (outer screen) | 1398 x 2034 | 460 | 77.19 |
| iPhone Duo (inner screen) | 1878 x 2670 | 430 | 110.93 |
| iPad (9th generation) | 1620 x 2160 | 264 | 155.86 |
| iPad (10th generation, A16); iPad Air 11-inch (4th gen to M4) | 1640 x 2360 | 264 | 157.79 |
| iPad mini (6th generation, A17 Pro) | 1488 x 2266 | 326 | 115.94 |
| iPad mini (A20 Pro) | 1512 x 2316 | 326 | 117.81 |
| iPad Pro 11-inch (2nd to 4th generation) | 1668 x 2388 | 264 | 160.48 |
| iPad Pro 11-inch (M4, M5) | 1668 x 2420 | 264 | 160.48 |
| iPad Pro 12.9-inch (4th to 6th gen); iPad Air 13-inch (M2 to M4) | 2048 x 2732 | 264 | 197.04 |
| iPad Pro 13-inch (M4, M5) | 2064 x 2752 | 264 | 198.58 |
| Pixel 6 | 1080 x 2400 | 411 | 66.74 |
| Pixel 6 Pro | 1440 x 3120 | 512 | 71.44 |
| Pixel 6a | 1080 x 2400 | 429 | 63.94 |
| Pixel 7 | 1080 x 2400 | 416 | 65.94 |
| Pixel 7 Pro | 1440 x 3120 | 512 | 71.44 |
| Pixel 7a | 1080 x 2400 | 429 | 63.94 |
| Pixel Fold (outer screen) | 1080 x 2092 | 408 | 67.24 |
| Pixel Fold (inner screen) | 1840 x 2208 | 380 | 122.99 |
| Pixel 8 | 1080 x 2400 | 428 | 64.09 |
| Pixel 8 Pro | 1344 x 2992 | 489 | 69.81 |
| Pixel 8a | 1080 x 2400 | 430 | 63.80 |
| Pixel 9 | 1080 x 2424 | 422 | 65.00 |
| Pixel 9 Pro | 1280 x 2856 | 495 | 65.68 |
| Pixel 9 Pro XL | 1344 x 2992 | 486 | 70.24 |
| Pixel 9 Pro Fold (outer screen) | 1080 x 2424 | 422 | 65.00 |
| Pixel 9 Pro Fold (inner screen) | 2076 x 2152 | 373 | 141.37 |
| Pixel 9a | 1080 x 2424 | 422 | 65.00 |
| Pixel 10 | 1080 x 2424 | 422 | 65.00 |
| Pixel 10 Pro | 1280 x 2856 | 495 | 65.68 |
| Pixel 10 Pro XL | 1344 x 2992 | 486 | 70.24 |
| Pixel 10 Pro Fold (outer screen) | 1080 x 2364 | 408 | 67.24 |
| Pixel 10 Pro Fold (inner screen) | 2076 x 2152 | 373 | 141.37 |
| Pixel 10a | 1080 x 2424 | 422.2 | 64.97 |
| Pixel 11 | 1080 x 2424 | 422 | 65.00 |
| Pixel 11 Pro | 1280 x 2856 | 495 | 65.68 |
| Pixel 11 Pro XL | 1344 x 2992 | 486 | 70.24 |
| Pixel 11 Pro Fold (outer screen) | 1080 x 2342 | 399 | 68.75 |
| Pixel 11 Pro Fold (inner screen) | 2076 x 2152 | 372 | 141.75 |
| Pixel Tablet | 1600 x 2560 | 276 | 147.25 |

## Fastener data

Metric, preferred sizes, in mm: coarse pitch (ISO 261), hex nut width across flats s and height m (ISO 4032), hex bolt head height k (ISO 4014 / ISO 4017; s as for the nut), plain washer hole d1, outside d2 and thickness h (ISO 7089), socket head cap screw head diameter dk, head height k and hex key s (ISO 4762). Values were taken from published tables of these standards (wermac.org, amesweb.info, engineersedge.com) and checked against each other where two sources gave the same column.

| Size | Pitch | Nut s | Nut m | Bolt head k | Washer d1 | Washer d2 | Washer h | Cap dk | Cap k | Hex key |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| M1.6 | 0.35 | 3.2 | 1.3 | 1.1 | 1.7 | 4 | 0.3 | 3 | 1.6 | 1.5 |
| M2 | 0.4 | 4 | 1.6 | 1.4 | 2.2 | 5 | 0.3 | 3.8 | 2 | 1.5 |
| M2.5 | 0.45 | 5 | 2 | 1.7 | 2.7 | 6 | 0.5 | 4.5 | 2.5 | 2 |
| M3 | 0.5 | 5.5 | 2.4 | 2 | 3.2 | 7 | 0.5 | 5.5 | 3 | 2.5 |
| M4 | 0.7 | 7 | 3.2 | 2.8 | 4.3 | 9 | 0.8 | 7 | 4 | 3 |
| M5 | 0.8 | 8 | 4.7 | 3.5 | 5.3 | 10 | 1 | 8.5 | 5 | 4 |
| M6 | 1 | 10 | 5.2 | 4 | 6.4 | 12 | 1.6 | 10 | 6 | 5 |
| M8 | 1.25 | 13 | 6.8 | 5.3 | 8.4 | 16 | 1.6 | 13 | 8 | 6 |
| M10 | 1.5 | 16 | 8.4 | 6.4 | 10.5 | 20 | 2 | 16 | 10 | 8 |
| M12 | 1.75 | 18 | 10.8 | 7.5 | 13 | 24 | 2.5 | 18 | 12 | 10 |
| M16 | 2 | 24 | 14.8 | 10 | 17 | 30 | 3 | 24 | 16 | 14 |
| M20 | 2.5 | 30 | 18 | 12.5 | 21 | 37 | 3 | 30 | 20 | 17 |
| M24 | 3 | 36 | 21.5 | 15 | 25 | 44 | 4 | 36 | 24 | 19 |
| M30 | 3.5 | 46 | 25.6 | 18.7 | 31 | 56 | 4 | 45 | 30 | 22 |
| M36 | 4 | 55 | 31 | 22.5 | 37 | 66 | 5 | 54 | 36 | 27 |
Inch, UNC threads per inch (ASME B1.1) and finished hex nuts (ASME B18.2.2), basic sizes in inches:

| Size | Threads per inch | Nut across flats | Nut thickness |
| --- | --- | --- | --- |
| 1/4 | 20 | 7/16 | 7/32 |
| 5/16 | 18 | 1/2 | 17/64 |
| 3/8 | 16 | 9/16 | 21/64 |
| 7/16 | 14 | 11/16 | 3/8 |
| 1/2 | 13 | 3/4 | 7/16 |
| 9/16 | 12 | 7/8 | 31/64 |
| 5/8 | 11 | 15/16 | 35/64 |
| 3/4 | 10 | 1 1/8 | 41/64 |
| 7/8 | 9 | 1 5/16 | 3/4 |
| 1 | 8 | 1 1/2 | 55/64 |

## What has been checked

| Claim | How it is known |
| --- | --- |
| The page passes the safety rules (policy, no network, no storage, no HTML from text) | Tested automatically: `npm test` (page-check) |
| Each device's data is self-consistent | Tested automatically: `npm test` |
| Each iPhone and iPad screen size is recognised, or offered as a choice when shared | Tested automatically in simulated screens: `npm run test:browser` (Chromium, WebKit, Firefox where it can simulate) |
| Each Pixel is recognised by its model name, foldables by shape | Tested automatically in Chromium with simulated Client Hints |
| Readings in mm, cm and inch; fine adjustment limits; zoom warning | Tested automatically |
| Every tool, shape, fastener part and size draws without errors, in mm and inch | Tested automatically |
| Number fields convert units, clamp to their limits and ignore bad input | Tested automatically |
| Protractor angles and compass centre follow taps | Tested automatically |
| Shape perimeters and areas match exact formulas (polygon, rounded rectangle, ellipse, star, superellipse, rose, spiral, parabola, hyperbola, involute, evolute, cycloid, catenary) | Tested automatically |
| Every dimension line on a shape is exactly as long as the value it shows, at default, smallest and largest settings | Tested automatically |
| Every reference card item is listed in CARDS.md exactly as the page describes it, is drawn at the size its description gives, fits in the drawing, and shows its size when tapped | Tested automatically |
| Round items' side views are as wide as their diameter, and batteries' and coins' are exactly as long or thick as their notes say | Tested automatically |
| Every shape's default drawing, labels included, fits across the narrowest listed screen in mm and in inches, and starts centred | Tested automatically |
| Every description of every shape stays consistent: writing back its own values changes nothing, changing one field keeps the description's other fields, every field and dimension line uses a symbol from the formula, and known cases agree (ellipse a = 20, e = 0.6 gives b = 16, c = 12; hexagon side 10 gives R = 10; a catenary's typed sag comes back; a circle typed by C or A gives r) | Tested automatically |
| Published values (AWG 0, 10, 24; ring size 7; M6 and 1/4-20 tap drills; quarter, 2 euro, AA, CR2032, 18650, A4, 0805, NPS 1/2) appear in CARDS.md as printed in the sources | Tested automatically |
| Range finder bars are drawn object height x eye distance / distance tall (read back from the canvas pixels), taps read the distance between bars, and the eye distance is 0.36 x your height unless typed; font sizes are pt / 72 inch | Tested automatically; the range finder's real-world accuracy, and the 0.36 rule, have not been measured |
| Every scale starts at a drawn 0 line inside the display, and every instruction that places something on the glass says to do it gently | Tested automatically (no "left edge of the screen"; "gently" next to any place/lay/rest on) |
| The 0 line is 5 mm inside the display (8 mm on the curved Pixel 6 Pro and 7 Pro), with equal right margins, and the scale is unchanged | Tested automatically in Chromium, WebKit and Firefox (simulated screens) |
| A drawing taller than the screen can be scrolled past (vertical swipes on it scroll the page) | Tested automatically (the CSS setting and the cancelled-touch handling); a phone user reported the page stuck before this fix, 15 December 2026 |
| Fastener data is self-consistent (nut wider than thread, washer hole larger than thread, and so on) and matches the tables above | Tested automatically; values copied from published tables, not from the standards' own text |
| The ruler matches a real ruler on a real device | **Not yet checked by hand.** Expected from the data; please report results |

## How to edit and test

Everything is in `index.html`. The device table is the `DEVICES` list near the top of the script. After editing the script or the style:

```bash
node tests/page-check.mjs index.html --fix-fingerprints   # update the security policy's fingerprints
npm test                                                  # Node only, no install needed
npm ci && npx playwright install chromium webkit firefox  # once, for the browser tests
npm run test:browser
```

If you add a device, add its row to the table above too (the tests check that they match). If you add or change a reference card item, change its line in CARDS.md to match the page's description; the browser test names any line that differs.

## Licence

MIT, see [LICENSE](LICENSE). iPhone and iPad are trademarks of Apple Inc. Pixel is a trademark of Google LLC. This project is not affiliated with either.
