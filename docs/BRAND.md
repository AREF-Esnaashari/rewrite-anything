# rewrite-anything brand

Concept "Snap": two rounded frames overlap. The first (ink) is the original, the second (green) is the rewrite. Where they overlap the fill is green with a white check: it still works the same.

## Files (README copies live in `.github/assets/`)

| File | Use |
| --- | --- |
| `mark.svg`, `mark-dark.svg` | Full mark, 64 px and up. Light and dark backgrounds. |
| `mark-small.svg`, `mark-small-dark.svg` | Simplified mark for 16 to 32 px (thicker strokes, one solid green tile, bigger check). |
| `mark-{1024,512,256,128,64}.png` | Full mark, transparent. |
| `mark-{32,16}.png`, `mark-dark-{32,16}.png` | Small mark. |
| `favicon.ico` (16/32/48), `favicon.svg` | Favicon. The SVG follows the light/dark colour scheme. |
| `apple-touch-icon.png` | 180 px, opaque white background. |
| `lockup-light.svg`, `lockup-dark.svg` (+ `@2x.png`) | Mark plus wordmark. Text is outlined, no font needed. |
| `wordmark-light.svg`, `wordmark-dark.svg` (+ `@2x.png`) | Wordmark only. |
| `social-preview-{light,dark}.png` | 1280 x 640. |
| `hero-poster-{light,dark}.png` | README hero: two phone screens, before and after, "proven" badge. 1280 x 640. |
| `hero-poster-api-dark.png` | Dark API-style poster, two JSON responses. Not used in the README until the backend gate passes. |
| `tokens.json` | Colours, type, radii. |


## Rules

- Use `mark-small` at 32 px and below, the full mark at 64 px and up. Between 33 and 63 px use the full mark if it stays crisp, otherwise the small one.
- On dark backgrounds use the `-dark` files (light ink frame). The green never changes.
- Clear space: at least one quarter of the mark's width on every side. Minimum sizes: full mark 64 px, small mark 16 px, lockup 120 px wide.
- The wordmark is always lowercase `rewrite-anything`, with the hyphen in green.
- Green text on light backgrounds is `#0F9D63`; on dark `#2FD68F`. The bright `#19C37D` is for fills and the mark only.

## Don'ts

- Do not recolour, swap, stretch, rotate, outline or add shadows, gradients or glows to the mark.
- Do not fill the ink frame or put the check outside the overlap on the full mark.
- Do not place the mark on busy photos or low-contrast backgrounds.
- Do not use third-party logos (React, Expo, Swift, Apple, Laravel, Express and so on). Framework names appear as plain text only, in the system or mono type.
- Posters show illustrative screens and JSON. Never put counts, scores or "verified" claims on a poster unless they come from a real, published parity report. The badge reads "proven ≡" with no numbers.

## Licences

Original artwork. Wordmark glyphs are JetBrains Mono (SIL OFL 1.1), outlined to paths.
