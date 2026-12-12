# AGENTS.md

Instructions for coding agents working **on this repository** (the `nativeany` CLI and skill).
To **use** native-anything to port an app, read `skills/native-anything/SKILL.md` instead.

## Layout

- `src/cli.ts`: command-line entry (`nativeany`).
- `src/inventory/`: static scan of an Expo / RN app (routes, deep links, native modules, port order).
- `src/sim/`: simulator control (`simctl`), stable capture, Maestro, builds.
- `src/parity/`: pixel diff (`pixel.ts`), element frames (`frames.ts`), verdict and thresholds
  (`verdict.ts`), the parity run (`run.ts`).
- `src/report/`: HTML board and GIF.
- `skills/native-anything/`: the agent skill (SKILL.md, references, Swift snippets).
- `examples/streakly-swiftui/`: the sample port and its parity board.
- `test/`: unit tests (`node:test`), fixtures for the inventory scanner.

## Commands

```
npm ci
npm run lint        # biome
npm run typecheck   # tsc --noEmit
npm test            # builds, then node --test
```

Unit tests run on any OS. Simulator features need macOS, Xcode, an iOS runtime and Maestro.

## Rules

- Node >= 20, TypeScript, ESM. Runtime dependencies stay minimal (pngjs, pixelmatch).
- Do not change default thresholds or the ink / cluster definitions without a parity run that
  shows why (before and after numbers), and update `skills/native-anything/references/thresholds.md`.
- A new layout rule in `references/layout-rules.md` needs evidence from a parity run.
- `RNLayout.swift` exists twice (skill snippet and the sample); keep them identical.
- Never commit screenshots of private apps. Sample images come from the MIT-licensed Streakly port.
- Commit messages: short, imperative, plain.
