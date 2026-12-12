<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/logo-dark.svg">
    <img src="docs/brand/logo.svg" alt="native-anything" width="420">
  </picture>
</p>

<p align="center"><b>Port your React Native / Expo app to SwiftUI, one screen at a time,<br>
each screen checked against the original on the iOS simulator.</b></p>

<p align="center">
  <img src="examples/streakly-swiftui/parity/parity.gif" alt="Parity board: five Streakly screens go from red to green as the SwiftUI port converges on the React Native original" width="100%">
</p>

native-anything is two things:

- **An agent skill** ([`skills/native-anything`](skills/native-anything/SKILL.md)) for Claude
  Code, Codex, Cursor and other coding agents: the method (inventory, scaffold, port one screen,
  parity loop, next screen), React Native to SwiftUI layout rules learned from real parity runs,
  and Swift helpers.
- **A CLI, `nativeany`**, that tells the agent when a screen is done. It opens the same route in
  the original app and in the SwiftUI app on the same simulator, and compares them: pixel
  "ink" match, solid diff clusters with the offset that would fix them, and element frames from
  the accessibility tree. Then it draws a parity board.

The agent writes the SwiftUI. The CLI decides whether it matches. A screen is only done when
`nativeany parity` says **PASS**.

## Example: Streakly

[Streakly](https://github.com/TanturliMatteo/streakly) is an MIT habit tracker (Expo SDK 58,
React Native 0.88, Expo Router, Reanimated 4). All five screens were ported to SwiftUI with the
skill: [`examples/streakly-swiftui`](examples/streakly-swiftui).

| Screen | Route | First run ink | Final ink | Elements: within 2 pt + text-box rule | Runs | Status |
|---|---|---|---|---|---|---|
| Settings | `/settings` | 89.25% | 98.94% | 9 + 5 of 14 | 5 | PASS |
| New habit | `/new` | 94.79% | 99.83% | 34 + 5 of 39 | 9 | PASS |
| Edit habit | `/edit/h1` | 94.71% | 99.82% | 36 + 5 of 41 | 6 | PASS |
| Today (3 seeded habits) | `/` | 96.43% | 98.93% | 7 + 2 of 9 | 7 | PASS |
| Habit detail (stats, weekly chart, top of calendar) | `/habit/h1` | 99.56% | 99.67% | 33 + 8 of 41 | 5 | PASS |

Runs include re-checks (the last run of every screen is a fresh recapture of both apps). Text-box
rule: RN reports a stretched text box, SwiftUI the glyph box; same origin (or centre / trailing
edge) and height passes. The habit detail screen passed on its first run: it was ported after the shared header and
theme had been fixed on Settings, and its charts are plain shapes.

Honest limits of this example: light mode only, first viewport only (the habit screen continues
below the fold), still frames only (no animations or gestures compared), reminders and the time
wheels not ported. Two offsets are calibrated rather than derived (listed in
[MAPPING.md](examples/streakly-swiftui/MAPPING.md)). The ink score counts accent fills (buttons,
toggles, chart bars) as ink, like the gate did. With a much stricter definition that also
excludes every colour covering 0.2% of the screen (accents and solid text colours), Settings
and Today drop to 95.7% and Habit detail to 97.2%; New and Edit stay at 99.6%.

## How it works

```
nativeany inventory ../my-expo-app --init   # routes, deep links, native modules -> SwiftUI, port order
nativeany capture --build                   # Release build of the original, capture every route
# the agent ports one screen to SwiftUI
nativeany parity settings                   # build, open the same route, diff, PASS / CLOSE / FAIL
nativeany report                            # HTML board + parity.gif
```

`nativeany parity` output tells the agent what to fix:

```
FAIL today #4  ink 97.19%  content 99.31%  raw 99.82%  largest cluster 121 px²
  - ink match 97.19% < 98.5%
  cluster 121 px² at [150,87 6x9] pt: native is off by dx=-2.33 dy=0.00 pt (aligning fixes 29%)
PASS today #6  ink 98.93%  content 99.74%  raw 99.93%  largest cluster 57 px²
```

**What PASS means** (defaults; evidence in [docs/GATE-NOTES.md](docs/GATE-NOTES.md)):

1. Ink match of at least 98.5%. Ink pixels are those that are not a flat surface colour (your
   background and card tokens). Status bar and home indicator are masked.
   Raw "% identical pixels" is not used: a white background makes a naive port score 99.3%.
2. No solid diff cluster over 150 px² (a missing or moved element), while 1 px sub-point edge
   slivers are tolerated.
3. Every labelled React Native element exists in the SwiftUI accessibility tree with the same
   label, within 2 pt on x, y and height.

The skill teaches the rules that cost the most iterations, for example: RN text wraps without
SwiftUI's orphan avoidance, RN `lineHeight` lifts the baseline, Yoga snaps to 1/3 pt, RN
`opacity` is group opacity, a `Pressable` exposes one accessibility element with the joined
texts. See [layout-rules.md](skills/native-anything/references/layout-rules.md).

## Requirements

- macOS with Xcode and an iOS simulator runtime (tested: Xcode 26.4, iOS 26.4, 8 GB M-series Mac)
- [Maestro](https://maestro.mobile.dev) (element hierarchy, and the one-time deep-link prompt)
- Node.js 20 or newer
- ffmpeg (optional, for the GIF)
- The original app must build for the simulator (Expo: `expo prebuild`, `pod install`).

`nativeany doctor` checks all of these.

## Install

```sh
npm install -g native-anything     # or run with npx native-anything <command>
nativeany doctor
```

Add the skill to your agent:

```sh
# Claude Code (project skill)
mkdir -p .claude/skills && cp -R "$(npm root -g)/native-anything/skills/native-anything" .claude/skills/
# Codex / Cursor / others: point the agent at skills/native-anything/SKILL.md (or AGENTS.md include)
```

Then ask your agent: *"Port the settings screen of ../my-expo-app to SwiftUI with native-anything."*

## Configuration

`nativeany inventory --init` writes a starter `nativeany.config.json`:

```json
{
  "device": "iPhone 16",
  "appearance": "light",
  "original": { "bundleId": "com.example.app", "scheme": "myapp", "project": "../my-expo-app",
                "app": "path/to/Release-iphonesimulator/MyApp.app" },
  "native": { "bundleId": "com.example.app.native", "app": "build/MyAppNative.app",
              "build": "./build.sh", "routeMode": "launch-arg" },
  "seed": "node seed/seed.mjs",
  "flats": ["#FFFFFF", "#F0F0F3"],
  "screens": [{ "name": "settings", "route": "/settings" }, { "name": "item", "route": "/item/1" }]
}
```

- `seed` writes the same fixture into both apps (needed for dynamic routes):
  [fixtures.md](skills/native-anything/references/fixtures.md).
- `flats` are your surface colour tokens, excluded from the ink score. Do not add text colours.
- `masks` per screen hide content that differs by nature (a clock). Each mask shows on the board.
- `${ENV}` placeholders are expanded, so configs can be shared.

## What it is not

- Not a transpiler. An agent (or you) writes real SwiftUI; the tool verifies it.
- iOS only for now. Kotlin / Jetpack Compose is planned for 0.2, web to Expo after that.
- It compares still frames of the first viewport. Animations, gestures, scrolling content and
  behaviour still need your tests.
- Parity is measured on the simulator, light mode by default. Thresholds come from light,
  system-font screens; image-heavy or dark screens may need their own `flats`.

## Docs

- [Skill and method](skills/native-anything/SKILL.md)
- [Layout rules](skills/native-anything/references/layout-rules.md),
  [navigation and state](skills/native-anything/references/navigation-and-state.md),
  [parity loop](skills/native-anything/references/parity-loop.md),
  [thresholds](skills/native-anything/references/thresholds.md)
- [Contributing](CONTRIBUTING.md), [good first issues](docs/good-first-issues.md),
  [security](SECURITY.md), [changelog](CHANGELOG.md)

## Legal

MIT, Copyright (c) 2026 Faris Basha. Not affiliated with or endorsed by Meta, Apple or Expo.
React Native is a trademark of Meta Platforms, Inc.; Swift, SwiftUI, Xcode and iOS are
trademarks of Apple Inc.; Expo is a trademark of 650 Industries, Inc. The Streakly example is
derived from MIT-licensed code by Matteo Tanturli ([license](examples/streakly-swiftui/LICENSE-streakly)).
