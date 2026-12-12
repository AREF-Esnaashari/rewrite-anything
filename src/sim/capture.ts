import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { PNG } from 'pngjs';

import type { NativeAnyConfig, ScreenConfig } from '../config.js';
import { resolvePath } from '../config.js';
import { sleep } from '../util/exec.js';
import { step, warn } from '../util/log.js';
import { lumaStdDev } from '../util/png.js';
import { approvalFlow, runFlow } from './maestro.js';
import { type Device, launch, openUrl, schemeApproved, screenshot, terminate } from './simctl.js';

export interface StableShot {
  file: string;
  captures: number;
  stable: boolean;
  ms: number;
}

/**
 * Screenshots until two consecutive captures are identical and not blank (a cold launch is
 * black, the splash is one colour: both pass a naive "identical twice" check).
 */
export async function stableShot(udid: string, out: string, timeoutS = 25, gapMs = 700): Promise<StableShot> {
  const start = Date.now();
  const tmp = `${out}.tmp.png`;
  let prev = '';
  let n = 0;
  while (Date.now() - start < timeoutS * 1000) {
    await screenshot(udid, tmp);
    n++;
    const buf = fs.readFileSync(tmp);
    const img = PNG.sync.read(buf);
    const blank = lumaStdDev(img) < 0.01;
    const hash = crypto.createHash('sha1').update(img.data).digest('hex');
    if (!blank && hash === prev) {
      fs.renameSync(tmp, out);
      return { file: out, captures: n, stable: true, ms: Date.now() - start };
    }
    prev = blank ? '' : hash;
    await sleep(gapMs);
  }
  if (fs.existsSync(tmp)) fs.renameSync(tmp, out);
  return { file: out, captures: n, stable: false, ms: Date.now() - start };
}

export const routeUrl = (scheme: string, route: string) => `${scheme}://${route.replace(/^\/+/, '')}`;

/** Makes sure `<scheme>://` opens without the system prompt (one Maestro accept, remembered by iOS). */
export async function ensureSchemeApproved(d: Device, scheme: string, bundleId: string): Promise<void> {
  if (await schemeApproved(d, scheme, bundleId)) return;
  step(`approving ${scheme}:// once through Maestro (iOS asks "Open in …?" the first time)`);
  const r = await runFlow(d.udid, approvalFlow(bundleId, routeUrl(scheme, '')));
  if (r.code !== 0 || !(await schemeApproved(d, scheme, bundleId))) {
    warn(`could not confirm the deep-link approval for ${scheme}:// (maestro exit ${r.code})`);
  }
}

export type Side = 'original' | 'native';

/** Terminates both apps (no "◀ App" breadcrumb), opens `screen` in one of them, captures a stable frame. */
export async function captureScreen(
  cfg: NativeAnyConfig,
  d: Device,
  side: Side,
  screen: ScreenConfig,
  out: string,
): Promise<StableShot> {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await terminate(d.udid, cfg.original.bundleId);
  await terminate(d.udid, cfg.native.bundleId);
  if (side === 'original') {
    await ensureSchemeApproved(d, cfg.original.scheme, cfg.original.bundleId);
    const route = screen.route.replace(/^\/+/, '');
    if (route === '') {
      await launch(d.udid, cfg.original.bundleId);
    } else {
      await openUrl(d.udid, routeUrl(cfg.original.scheme, route));
    }
  } else {
    const route = screen.nativeRoute ?? screen.route;
    if (cfg.native.routeMode === 'deeplink') {
      if (!cfg.native.scheme) throw new Error('native.routeMode "deeplink" needs native.scheme');
      await ensureSchemeApproved(d, cfg.native.scheme, cfg.native.bundleId);
      await openUrl(d.udid, routeUrl(cfg.native.scheme, route));
    } else {
      await launch(d.udid, cfg.native.bundleId, ['-NativeAnyRoute', route]);
    }
  }
  const shot = await stableShot(d.udid, out, cfg.settleTimeout);
  if (!shot.stable)
    warn(`${side} ${screen.name}: screen did not settle in ${cfg.settleTimeout}s (animation?)`);
  return shot;
}

export function nativeAppPath(cfg: NativeAnyConfig): string {
  return resolvePath(cfg, cfg.native.app);
}
