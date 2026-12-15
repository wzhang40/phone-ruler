# Phone Ruler

A ruler at true physical size along the width of the screen (parallel to the address bar) on iPhone, iPad and Google Pixel devices. One self-contained HTML file: no downloads, no storage, no network.

**Live page:** https://wzhang40.github.io/phone-ruler/ (after publishing)

## How to use it

1. Open the page. It tries to recognise the device and says how it decided.
2. If it can't tell, or guesses wrong, choose your device from the list.
3. Choose mm, cm or inch. Tap or drag on the ruler to read a distance from the left edge of the screen.
4. Check the scale once: tick the bank card box and lay a real bank card (85.60 x 53.98 mm, ISO/IEC 7810 ID-1) on the outline, or hold a real ruler against the screen. If it is off, use the fine adjustment.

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
- **Fine adjustment:** 90% to 110%. It is not saved; it resets when the page is reloaded.
- **Rounded corners and camera cut-outs** may hide the first millimetres at the edge. The 0 mark is at the left edge of the screen.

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

## What has been checked

| Claim | How it is known |
| --- | --- |
| The page passes the safety rules (policy, no network, no storage, no HTML from text) | Tested automatically: `npm test` (page-check) |
| Each device's data is self-consistent | Tested automatically: `npm test` |
| Each iPhone and iPad screen size is recognised, or offered as a choice when shared | Tested automatically in simulated screens: `npm run test:browser` (Chromium, WebKit, Firefox where it can simulate) |
| Each Pixel is recognised by its model name, foldables by shape | Tested automatically in Chromium with simulated Client Hints |
| Readings in mm, cm and inch; fine adjustment limits; zoom warning | Tested automatically |
| The ruler matches a real ruler on a real device | **Not yet checked by hand.** Expected from the data; please report results |

## How to edit and test

Everything is in `index.html`. The device table is the `DEVICES` list near the top of the script. After editing the script or the style:

```bash
node tests/page-check.mjs index.html --fix-fingerprints   # update the security policy's fingerprints
npm test                                                  # Node only, no install needed
npm ci && npx playwright install chromium webkit firefox  # once, for the browser tests
npm run test:browser
```

If you add a device, add its row to the table above too (the tests check that they match).

## Licence

MIT, see [LICENSE](LICENSE). iPhone and iPad are trademarks of Apple Inc. Pixel is a trademark of Google LLC. This project is not affiliated with either.
