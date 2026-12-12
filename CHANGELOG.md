# Changelog

## 0.1.0 (unreleased)

First release.

- `nativeany doctor`: checks macOS, Node, Xcode, iOS simulator runtime, Maestro, Java, ffmpeg,
  XcodeGen and free disk.
- `nativeany inventory`: scans an Expo Router or React Navigation app: routes (groups, dynamic
  and catch-all segments), deep-link schemes, native modules with SwiftUI / iOS equivalents
  (about 80 packages), per-screen difficulty and a suggested port order. JSON + Markdown.
  `--init` writes a starter `nativeany.config.json`.
- `nativeany capture`: Release simulator build of the original (`--build`, retries the Expo
  module-scan timeout once), deep link to every route, stable screenshots (rejects black and
  splash frames), status bar fixed at 9:41, element hierarchy, cached per day. The deep-link
  "Open in …?" prompt is pre-approved before boot, with a Maestro fallback.
- `nativeany parity`: builds and installs the SwiftUI app, opens the same route with a launch
  argument, diffs it: ink match, content and raw scores, solid diff clusters with suggested
  offsets, element frames from `maestro hierarchy` when pixels pass. pass / candidate / close /
  fail. Every run is kept.
- `nativeany seed`: runs the config's seed hook (same fixture in both apps).
- `nativeany report`: HTML parity board (original / native / diff per screen, history) and a
  red-to-green `parity.gif`.
- Agent skill `skills/native-anything`: method, layout rules with evidence, navigation and
  state mapping, fixtures, thresholds, mapping-file template, Swift snippets (`RNText`,
  `RNTextInput`, `RNSwitch`, `rnRound`, route hook, swiftc build script).
- Example: Streakly (Expo SDK 58) ported to SwiftUI, five screens.
