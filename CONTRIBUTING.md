# Contributing

Thanks for helping. This project ports React Native / Expo screens to SwiftUI and checks each one against the original. Small, evidence-backed changes are the easiest to merge.

## Setup

You need Node 20 or newer.

```sh
git clone https://github.com/farisbasha/native-anything
cd native-anything
npm ci
```

## Checks

```sh
npm run lint        # biome
npm run typecheck   # tsc --noEmit
npm test            # builds, then runs node --test
```

Unit tests run on any OS. Features that drive the simulator (`capture`, `parity`, `seed`) need macOS, Xcode, Maestro and ffmpeg. Run `nativeany doctor` to see what is missing.

## Layout

| Path | What it holds |
| --- | --- |
| `src/inventory/` | Project scan: routes, deep links, native modules, port order. |
| `src/parity/` | Capture, ink match and element-frame comparison. |
| `src/sim/` | `xcrun simctl`, Maestro and ffmpeg wrappers. |
| `src/report/` | HTML parity board and GIF. |
| `skills/native-anything/` | The agent skill: `references/` (rules) and `snippets/` (SwiftUI code). |
| `examples/streakly-swiftui/` | Sample port with its parity results. |
| `test/` | Unit tests and fixtures. |

## Add a native-module mapping

1. Open `src/inventory/modules.ts`.
2. Add an entry to `MODULE_TABLE` with the package name (a trailing `*` matches a prefix), an effort (`drop`, `easy`, `medium`, `hard`), the SwiftUI or iOS counterpart, and a short note on what to watch for.
3. Add or extend a test in `test/` and run `npm test`.

## Add an RN to SwiftUI layout rule

Rules live in `skills/native-anything/references/`, with code in `skills/native-anything/snippets/`.

Every rule needs evidence: a parity run before the rule (the mismatch) and after it (the match), with the numbers in the pull request. A rule without numbers will not be merged. Use the "New RN to SwiftUI rule" issue form to discuss it first.

## Parity thresholds

Do not change parity thresholds without evidence. Show runs that justify the new value and say which screens move.

## Screenshots

Never commit screenshots or recordings of private apps. Use the sample app or an app you own and may publish.

## Commits and pull requests

- Plain imperative commit messages, for example `Fix element frame offset in safe area`.
- One logical change per pull request.
- Fill in the pull request template.
