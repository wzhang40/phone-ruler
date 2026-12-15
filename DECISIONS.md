# Decisions

## D1. Scale from the spec sheet, not from guessed DPI (2026-12-15)
- **Context:** Browsers don't expose the physical size of a pixel.
- **Options:** (a) ask the person to calibrate every time with a card; (b) a table of devices keyed on CSS pixels per inch; (c) a table of panel widths in mm, divided into `screen.width`.
- **Decision:** (c), with (a) as a check and a fine adjustment.
- **Trade-offs:** (c) needs the model, but stays right under Display Zoom and Android display-size settings, which change CSS pixels per inch and would break (b). It costs one table row per panel.

## D2. Detection: exact screen size on Apple, model name on Pixel (2026-12-15)
- **Context:** Safari gives no model; Chrome on Android gives it through Client Hints.
- **Options:** fingerprinting with WebGL renderer strings or benchmarks; screen size; asking always.
- **Decision:** exact CSS screen size plus pixel ratio for Apple, Client Hints `model` for Pixel, and ask whenever the candidates differ in width.
- **Trade-offs:** WebGL is off in iPhone Lockdown Mode and is a fingerprinting surface, so it is not used. Some sizes are shared (11 Pro, 12/13 mini and Display Zoom), and there the person must choose.

## D3. No saved settings (2026-12-15)
- **Context:** The fine adjustment and the chosen model could be remembered.
- **Options:** localStorage; URL fragment; nothing.
- **Decision:** nothing, for the first version.
- **Trade-offs:** The person re-chooses after a reload when detection is ambiguous. Storage would add a permission the core function doesn't need. Revisit if people ask.

## D4. Supported devices: what runs the latest system in December 2026 (2026-12-15)
- **Context:** The request was "all models currently running the latest OS".
- **Decision:** iOS 27 iPhones (iPhone 11 and SE 2nd generation onwards, including iPhone Duo), iPadOS 27 iPads (iPad 9th generation, mini 6th generation, Air 4th generation, Pro 11-inch 2nd generation and Pro 12.9-inch 4th generation onwards), Android 17 Pixels (Pixel 6 onwards, Fold and Tablet, plus the Pixel 11 series).
- **Trade-offs:** The list goes out of date each year; adding a device is one row plus its README line.
