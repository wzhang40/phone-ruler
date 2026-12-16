# Security

The page is a ruler, drawing tools, reference cards and a range finder. It does not use the camera or any sensor. It reads the screen size, the pixel ratio, the user agent and (in Chromium browsers) the device model, all on the device, and draws lines. It keeps nothing and sends nothing.

## What it protects against

- **Injected code.** The Content-Security-Policy at the top of `index.html` allows only the page's own script and style, by SHA-256 fingerprint (`default-src 'none'`, no `unsafe-*`), and `require-trusted-types-for 'script'` makes Chromium refuse to turn text into code. Tested in `tests/browser.test.mjs`.
- **Leaking data.** The policy blocks every network request, and the code has no request, storage, cookie or clipboard calls (checked by `tests/page-check.mjs`). The model name from Client Hints is only compared with the table. `referrer` is `no-referrer`.
- **Text becoming HTML.** All text is set with `textContent`; there is no `innerHTML` or `eval` in the page.
- **Bad input.** The inputs are lists, radio buttons, checkboxes, a slider and number fields. Each value is checked before use: list choices against the allowed set, numbers with `Number()` and clamped to their stated limits (text that is not a number is ignored), the slider clamped to 90..110. Size limits also bound the work a drawing can cause (at most 20,000 points for a spiral of 50 turns).

## What it can't protect against

- Someone who can change the files in this repository or the GitHub Pages site.
- A compromised browser, operating system or device.
- A wrong measurement: if the device data, the browser's reported screen size, or the zoom is wrong, the ruler is wrong. Check it against a real ruler before relying on it.

## Reporting a problem

Please report security problems privately. On GitHub, open this repository's **Security** tab and choose **Report a vulnerability**. If that option isn't there, open an issue asking for a private contact, and leave out the details of the problem.
