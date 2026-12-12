# Brand

The mark shows two frames sliding into exact alignment. The red frame is the original (before, diff). The green frame is the native port (parity). Where they overlap, the fill is deep ink.

## Files

| File | Use |
| --- | --- |
| `logo.svg` | Mark and wordmark, for light backgrounds. |
| `logo-dark.svg` | Same, with light ink, for dark backgrounds. |
| `logo-mark.svg` | Square mark only (64 x 64), for avatars and favicons. |
| `logo.png` | `logo.svg` at 1200 px wide, transparent. |
| `social-preview.png` | 1280 x 640 GitHub social preview image. |

All SVGs have a transparent background and use a system font stack for the wordmark, so no font files are embedded.

## Colours

| Role | Hex |
| --- | --- |
| Before / diff (coral red) | `#E5484D` |
| Parity (green) | `#1FA971` |
| Ink, light backgrounds | `#1B2433` |
| Ink, dark backgrounds | `#E8ECF2` |

## Usage

- On GitHub, switch by theme with `<picture>`: `logo-dark.svg` for `prefers-color-scheme: dark`, `logo.svg` otherwise.
- Keep the mark at 16 px or larger. Leave clear space of at least one frame stroke around it.
- Do not recolour the frames, swap them, or fill the outlines.
- Do not add effects, shadows or gradients.
- The wordmark is always lowercase: `native-anything`.
- The mark is original. It is not related to any React, Swift, Apple, Meta or Expo mark.
