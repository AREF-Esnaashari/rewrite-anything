# Good first issues

Five well-scoped ideas. Open an issue or a discussion before you start so we can agree on the shape. See [CONTRIBUTING.md](../CONTRIBUTING.md) for setup and checks.

## 1. `nativeany parity --watch`

Context: after each Swift edit you rerun `nativeany parity <screen>` by hand. A watch mode would rerun it when sources change.

Files: `src/cli.ts` (flag and help text), `src/parity/run.ts`.

Acceptance:
- `--watch` runs parity once, then again when a file under the Swift source directory from the config changes.
- Changes are debounced, and a run in progress is not started twice.
- Ctrl-C exits cleanly and shuts nothing else down.
- A unit test covers the debounce logic without a simulator.

## 2. Scrolled-content parity

Context: v1 compares only the first viewport, so anything below the fold is not checked.

Files: `src/parity/run.ts`, `src/sim/` (scroll helper), `src/config.ts` (per-screen option).

Acceptance:
- A screen can opt in with a scroll distance or a number of pages.
- Both apps are scrolled the same distance and captured at each step.
- Ink match and element frames are reported per step.
- Default behaviour (first viewport only) does not change.

## 3. Dark-mode pass

Context: only light mode is compared today.

Files: `src/config.ts`, `src/sim/simctl.ts` (appearance), `src/parity/`, `skills/native-anything/references/`.

Acceptance:
- A run with `appearance: dark` sets the simulator appearance for both apps.
- References and results are stored separately from light runs.
- The sample app gets flats for its dark surface tokens, with parity numbers.

## 4. More native-module mappings

Context: `nativeany inventory` maps npm packages to SwiftUI counterparts and an effort level.

Files: `src/inventory/modules.ts`, `test/`.

Acceptance:
- Add entries with useful notes for at least three of: `expo-maps` (MapKit), `react-native-mmkv` (what to use instead, and migrating stored data), `expo-widgets` and WidgetKit (separate target, App Group data sharing), and others you have ported.
- Each entry has an honest effort level.
- A test checks that each new package is matched.

## 5. Warm XCUITest runner

Context: `maestro hierarchy` takes about 30 seconds per call, which dominates element-frame checks. A small XCUITest runner kept running on the simulator could dump elements in a few seconds.

Files: `src/sim/` (new runner wrapper), `src/parity/` (use it when available, fall back to Maestro).

Acceptance:
- A runner dumps the same element data the parity code reads today.
- If the runner is unavailable, the Maestro path still works.
- Timing before and after is included in the pull request.

## Not for first-timers

These are on the roadmap and need design discussion first:

- Kotlin / Jetpack Compose target (0.2).
- Web to Expo (after Compose).
