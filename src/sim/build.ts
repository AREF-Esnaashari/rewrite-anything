import fs from 'node:fs';
import path from 'node:path';

import type { NativeAnyConfig } from '../config.js';
import { resolvePath } from '../config.js';
import { run, sh, sleep } from '../util/exec.js';
import { info, step, warn } from '../util/log.js';

/** Expo's autolinking scanner has a hard-coded 5 s timeout that a cold build on a slow disk can hit. */
export const EXPO_SCAN_TIMEOUT = /Scanning for @ExpoModule classes didn.t complete/i;

/**
 * Optional cross-process lock for heavy builds: a directory created with mkdir (atomic).
 * Set NATIVEANY_BUILD_LOCK=/path/to/lockdir to serialise builds with other tools.
 */
export async function withBuildLock<T>(fn: () => Promise<T>): Promise<T> {
  const lock = process.env.NATIVEANY_BUILD_LOCK;
  if (!lock) return fn();
  let waited = false;
  for (;;) {
    try {
      fs.mkdirSync(lock);
      break;
    } catch {
      if (!waited) info(`waiting for build lock ${lock}`);
      waited = true;
      await sleep(15_000);
    }
  }
  try {
    return await fn();
  } finally {
    try {
      fs.rmdirSync(lock);
    } catch {
      warn(`could not remove build lock ${lock}`);
    }
  }
}

export interface BuildResult {
  ok: boolean;
  app: string;
  attempts: number;
  seconds: number;
  log: string;
}

/**
 * Release simulator build of the original app (bundle embedded, no Metro, no dev launcher).
 * Never `expo run:ios`: it opens Simulator.app and starts Metro.
 */
export async function buildOriginal(cfg: NativeAnyConfig, jobs = 4): Promise<BuildResult> {
  const o = cfg.original;
  if (!o.project) throw new Error('original.project is required to build the original app');
  const project = resolvePath(cfg, o.project);
  const iosDir = path.join(project, 'ios');
  if (!fs.existsSync(iosDir)) {
    throw new Error(
      `${iosDir} not found. Run \`npx expo prebuild -p ios\` and \`pod install\` in ${project} first.`,
    );
  }
  const workspace =
    o.workspace || (fs.readdirSync(iosDir).find((f) => f.endsWith('.xcworkspace')) ?? 'App.xcworkspace');
  const scheme = o.xcodeScheme || workspace.replace(/\.xcworkspace$/, '');
  const derived = resolvePath(cfg, o.derivedData || path.join(cfg.outDir, 'DerivedData-original'));
  const args = [
    '-workspace',
    path.join(iosDir, workspace),
    '-scheme',
    scheme,
    '-configuration',
    'Release',
    '-sdk',
    'iphonesimulator',
    '-destination',
    'generic/platform=iOS Simulator',
    '-derivedDataPath',
    derived,
    '-jobs',
    String(jobs),
    'ONLY_ACTIVE_ARCH=YES',
    'ARCHS=arm64',
    'CODE_SIGNING_ALLOWED=NO',
    'COMPILER_INDEX_STORE_ENABLE=NO',
    'build',
  ];
  const app = path.join(derived, 'Build/Products/Release-iphonesimulator', `${scheme}.app`);
  const start = Date.now();
  let log = '';
  let attempts = 0;
  const ok = await withBuildLock(async () => {
    for (attempts = 1; attempts <= 2; attempts++) {
      step(`xcodebuild ${scheme} Release (attempt ${attempts})`);
      const r = await run('xcodebuild', args, { cwd: iosDir, timeoutMs: 60 * 60 * 1000 });
      log = r.stdout.slice(-20_000) + r.stderr.slice(-20_000);
      if (r.code === 0) return true;
      if (attempts === 1 && EXPO_SCAN_TIMEOUT.test(log)) {
        warn('Expo module scan timed out (known cold-build issue); retrying once, incrementally');
        continue;
      }
      return false;
    }
    return false;
  });
  return { ok, app, attempts, seconds: Math.round((Date.now() - start) / 1000), log };
}

/** Runs the native app's build command (e.g. a swiftc fast path or xcodebuild). */
export async function buildNative(
  cfg: NativeAnyConfig,
): Promise<{ ok: boolean; seconds: number; log: string }> {
  if (!cfg.native.build) return { ok: true, seconds: 0, log: 'no build command configured' };
  step(`native build: ${cfg.native.build}`);
  const r = await sh(cfg.native.build, { cwd: cfg.root, timeoutMs: 30 * 60 * 1000 });
  return { ok: r.code === 0, seconds: Math.round(r.ms / 1000), log: (r.stdout + r.stderr).slice(-8000) };
}
