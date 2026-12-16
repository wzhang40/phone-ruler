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

## D5. Drawing tools in the same page (2026-12-15)
- **Context:** Z asked for set squares, a compass, a protractor, parametric shapes and curves, and fastener sizes, using the same screen scale.
- **Options:** one page per tool (each copying the device table and detection); one page with a tool picker.
- **Decision:** one page with a tool picker; each tool is an entry in `TOOLS` and `DRAW`.
- **Trade-offs:** one larger file (about 700 lines) instead of six copies of the device table that would drift apart. The ruler stays the first tool, so the existing link keeps working.

## D6. Fastener scope: preferred metric sizes and common inch nuts (2026-12-15)
- **Context:** "nuts, bolts, washers etc." covers thousands of standards.
- **Decision:** ISO preferred sizes M1.6 to M36 for hex nuts (ISO 4032), hex bolt heads (ISO 4014/4017), washers (ISO 7089) and socket head cap screws (ISO 4762); UNC 1/4" to 1" with finished hex nuts (ASME B18.2.2); a diameter gauge and a pitch comb. Nominal values only.
- **Trade-offs:** DIN sizes (such as 17 mm across flats for M10), fine threads, imperial bolts and washers are left out to keep the table checkable; they are one table row each to add.

## D7. Lengths and areas from sampled points (2026-12-15)
- **Context:** Most curves have no simple exact perimeter (ellipse, superellipse, Lissajous).
- **Decision:** sample 2,000 or more points, sum the straight pieces and use the shoelace area; show only length for curves that cross themselves. Tests compare with exact formulas where they exist.
- **Trade-offs:** an error under 0.01%, far below the screen's own accuracy, for code a reader can follow.

## D8. Reference cards and a range finder in the same page (2026-12-16)
- **Context:** Z asked for more reference cards (drills, wire, coins, paper, batteries, rings, electronics, pipes, fonts) and a range finder.
- **Options:** a page per card; one generic card layout in this page.
- **Decision:** one generic layout (`CARDS`, `cardLayout`, `drawCard`) with a few item kinds, plus small special tools for fonts and the range finder. Item lists and sources live in CARDS.md, which the tests compare with the page.
- **Trade-offs:** the page grows to about 1,100 lines, but each card is only data. Items larger than a phone screen (A4, Letter) are cut off; they are still useful on a tablet.

## D9. Range finder by similar triangles (2026-12-16)
- **Context:** A phone can't measure distance directly without the camera, which this page does not use.
- **Options:** camera and AR (needs permissions and is not in Lockdown Mode's reach); stadiametric estimate with a known object size and a measured eye-to-screen distance.
- **Decision:** the stadiametric estimate, with step-by-step instructions on the page and the accuracy stated (10 to 20%).
- **Trade-offs:** it depends on the person holding the phone steady at the typed distance; no permissions, nothing leaves the device.

## D10. Nothing goes on the glass (2026-12-16, revised by D11)
- **Context:** Z pointed out that a phone screen is fragile glass, opaque, and should stay clean, so tools that ask people to lay bolts, drills or cards on it are wrong.
- **Options:** keep contact-based instructions with a warning; redesign every use around holding things just above the screen or along its left edge.
- **Decision:** the second. Every instruction says to hold things just above the screen and look straight down, or to line them up with the left edge where scales start at 0. The thread pitch comb moved to the left edge so a bolt can be held beside the phone. The range finder compares the object seen just past the phone's edge with a scale along that edge. A test rejects wording that asks for contact.
- **Trade-offs:** holding a part above the glass adds a small size error (about 1% per 3 mm of height at 30 cm), which the page states.

## D11. Scales start at a drawn 0 line, and gentle placing is allowed (2026-12-16)
- **Context:** Z added that the same glass covers more than the display, its edges can be curved, and gently placing things on it is fine, as long as what is drawn is accurate in size. D10 used the left edge of the screen as the 0 mark, but that edge can sit under a rounded corner, a cut-out or a curve, and nothing physical marks it.
- **Options:** keep 0 at the screen edge and warn; inset every drawing by a fixed margin; read per-model bezel and curve sizes (no reliable published data).
- **Decision:** every tool draws inside a frame that starts 5 mm inside the display's safe area (CSS `env(safe-area-inset-*)`), or 8 mm on models marked `curved` (Pixel 6 Pro, 7 Pro; an estimate of the curved strip). A 0 line is drawn there and the margins are grey. The scale is unchanged. Instructions say to gently place clean objects or hold them just above, lined up with the 0 line. A test rejects "left edge of the screen" and placing wording without "gently".
- **Trade-offs:** 10 to 16 mm less drawing width. The 8 mm curved margin is an estimate, stated in the README.

## D12. Round parts show end and side views; shapes start small enough to fit (2026-12-16)
- **Context:** Z asked for both a top (end) view and a side view of wires, pipes and similar parts, suggesting the circle with two parallel lines from it, and for shape defaults that fit the drawing.
- **Options:** separate end and side drawings; Z's combined drawing; for shapes, scale the drawing to fit (it would no longer be true size) or choose smaller default sizes.
- **Decision:** the combined drawing: a circle, and two lines from its sides running down, d apart. Batteries, coins and button cells show their full length or thickness between two cross lines; wires, drills and pipes are cut off after 10 mm. Shapes keep true size: defaults were reduced so every drawing, labels included, is at most 40 mm wide (the narrowest listed drawing is 47.6 mm, iPhone 12 and 13 mini), and the drawing height grows to fit.
- **Trade-offs:** long batteries make tall cards (the page scrolls). A typed size larger than the screen is still cut off, which the README states.

## D13. The range finder becomes a printed-style card (2026-12-16)
- **Context:** Z asked for the range finder to work like plastic or paper rangefinder cards: a known height, bars for a sample of distances, read by matching, no recording or sums, with the eye distance guessed from the user's height when not measured.
- **Options:** keep the drag-and-calculate tool; a 1/x curve only; bars at sample distances with the curve through them.
- **Decision:** bars with the curve. Common objects with their heights printed, or a typed height; nearest and farthest distance and the number of bars can be typed; the eye distance is typed or taken as 0.36 x height. The drag gesture is gone, so the drawing scrolls like every other tool (no `touch-action: none`).
- **Trade-offs:** the 0.36 rule is rough and stated as such; reading by eye between bars is less exact than a drag, but needs nothing from the user. Bars are cut at 150 mm so the drawing stays a sensible size.

## D14. One shape, several linked descriptions (2026-12-16)
- **Context:** Z asked for each shape's formula, the same notation on the drawing and in the inputs, and all common representations kept consistent, or a choice of one if all would be too crowded.
- **Options:** show every representation's fields at once (too many fields for a phone); keep separate values per representation and sync them (easy to get out of step); keep one set of params and work every representation out of it.
- **Decision:** one set of params per shape; a "Described by" menu picks the representation whose fields are shown, and those fields are linked to the params rather than stored. The formula is drawn at the top, the dimension lines show the chosen fields, and the reading lists all values. Ellipses follow the math convention a >= b so that e and c are defined. The compass gets the same treatment (r, d, C, A), with a starting radius of 20 mm so it fits every screen.
- **Trade-offs:** only one representation's fields are editable at a time; a value that would push a param past its limit is clamped, and the field then shows the value actually used.

## D15. More spirals: logarithmic, golden, clothoid (2026-12-16)
- **Context:** Z asked whether other spirals make sense on a true-size page.
- **Options:** only curves whose size matters (Archimedean coils); add scale-free curves too.
- **Decision:** add the logarithmic spiral (by b, growth per turn, pitch angle or outer radius), the golden spiral (its special case, growing by phi every quarter turn) and the clothoid (by A, length and end radius). A log spiral looks the same at every scale, but its start radius a still gives it a real size; the clothoid is a real engineering curve (road and rail easements). The Archimedean spiral's gap is noted as the thickness of a wound coil.
- **Trade-offs:** the clothoid is limited to two turns, beyond which it only winds round its end point.
