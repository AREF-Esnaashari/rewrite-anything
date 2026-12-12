#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { loadConfig, screenByName } from './config.js';
import { doctor, formatChecks } from './doctor.js';
import { renderMarkdown } from './inventory/render.js';
import { scanProject, starterConfig } from './inventory/scan.js';
import {
  buildOriginalApp,
  ensureOriginal,
  openSession,
  parity,
  type RunRecord,
  reference,
  seed,
} from './parity/run.js';
import { writeReport } from './report/html.js';
import { shutdown } from './sim/simctl.js';
import { c, info, setQuiet } from './util/log.js';

const VERSION = '0.1.0';

const HELP = `nativeany ${VERSION}: port a React Native / Expo app to SwiftUI, one verified screen at a time

Usage
  nativeany doctor [--device <name|udid>]       check Xcode, simulator, Maestro, ffmpeg
  nativeany inventory [dir] [--out <dir>]       routes, deep links, native modules, port order
                      [--init]                  also write a starter nativeany.config.json
  nativeany capture [screen...] [--build]       capture the original app's screens (references)
                    [--refresh]                 recapture even if today's reference exists
  nativeany parity <screen...|--all>            build + capture the native screen, diff it
                   [--frames|--no-frames]       element frames: always / never (default: on pixel pass)
                   [--no-build] [--refresh]
  nativeany seed                                run the config's seed hook (same data in both apps)
  nativeany report [--no-gif]                   HTML parity board + red-to-green GIF
  nativeany shutdown                            shut the simulator down

Options
  --config <file>   path to nativeany.config.json (default: search upwards)
  --json            machine-readable output where supported
  -q, --quiet       less progress output
  -h, --help        this help
  -v, --version     version

Docs: https://github.com/farisbasha/native-anything`;

async function main(argv: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      config: { type: 'string' },
      device: { type: 'string' },
      out: { type: 'string' },
      init: { type: 'boolean' },
      build: { type: 'boolean' },
      'no-build': { type: 'boolean' },
      frames: { type: 'boolean' },
      'no-frames': { type: 'boolean' },
      refresh: { type: 'boolean' },
      all: { type: 'boolean' },
      'no-gif': { type: 'boolean' },
      json: { type: 'boolean' },
      quiet: { type: 'boolean', short: 'q' },
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' },
    },
  });
  if (values.version) {
    console.log(VERSION);
    return 0;
  }
  const [cmd, ...rest] = positionals;
  if (values.help || !cmd) {
    console.log(HELP);
    return cmd || values.help ? 0 : 1;
  }
  setQuiet(!!values.quiet);

  switch (cmd) {
    case 'doctor': {
      let device = values.device;
      if (!device) {
        try {
          device = loadConfig(values.config).device;
        } catch {
          /* no config: generic checks */
        }
      }
      const checks = await doctor(device);
      if (values.json) console.log(JSON.stringify(checks, null, 2));
      else console.log(formatChecks(checks));
      return checks.some((k) => k.required && !k.ok) ? 1 : 0;
    }

    case 'inventory': {
      const dir = path.resolve(rest[0] ?? '.');
      const inv = scanProject(dir);
      const out = path.resolve(values.out ?? path.join(dir, '.nativeany'));
      fs.mkdirSync(out, { recursive: true });
      fs.writeFileSync(path.join(out, 'inventory.json'), `${JSON.stringify(inv, null, 2)}\n`);
      fs.writeFileSync(path.join(out, 'inventory.md'), renderMarkdown(inv));
      if (values.init) {
        const f = path.join(process.cwd(), 'nativeany.config.json');
        if (fs.existsSync(f)) info(c.yellow(`kept existing ${f}`));
        else {
          fs.writeFileSync(f, `${JSON.stringify(starterConfig(inv, dir, process.cwd()), null, 2)}\n`);
          info(`wrote ${f}`);
        }
      }
      if (values.json) console.log(JSON.stringify(inv, null, 2));
      else console.log(renderMarkdown(inv));
      info(c.dim(`wrote ${path.join(out, 'inventory.json')} and inventory.md`));
      return 0;
    }

    case 'capture': {
      const cfg = loadConfig(values.config);
      const s = await openSession(cfg);
      if (values.build) await buildOriginalApp(s);
      else await ensureOriginal(s);
      const screens = rest.length ? rest.map((n) => screenByName(cfg, n)) : cfg.screens;
      for (const screen of screens) {
        const r = await reference(s, screen, { refresh: values.refresh, hierarchy: !values['no-frames'] });
        info(
          `${c.green('captured')} ${screen.name} ${screen.route} -> ${r.png} (${Math.round(r.ms / 1000)}s)`,
        );
      }
      return 0;
    }

    case 'seed': {
      const cfg = loadConfig(values.config);
      const s = await openSession(cfg);
      await seed(s);
      info('seeded');
      return 0;
    }

    case 'parity': {
      const cfg = loadConfig(values.config);
      const names = values.all ? cfg.screens.map((x) => x.name) : rest;
      if (names.length === 0) throw new Error('name a screen (or --all)');
      const s = await openSession(cfg);
      const frames = values.frames ? 'always' : values['no-frames'] ? 'never' : 'auto';
      const records: RunRecord[] = [];
      let built = false;
      for (const n of names) {
        const r = await parity(s, screenByName(cfg, n), {
          build: !values['no-build'] && !built,
          frames,
          refresh: values.refresh,
        });
        built = true;
        records.push(r);
      }
      if (values.json) console.log(JSON.stringify(records, null, 2));
      return records.every((r) => r.status === 'pass') ? 0 : 2;
    }

    case 'report': {
      const cfg = loadConfig(values.config);
      const out = await writeReport(cfg, { gif: !values['no-gif'] });
      info(`${c.green('board')} ${out.html}`);
      if (out.gif) info(`${c.green('gif')}   ${out.gif}`);
      return 0;
    }

    case 'shutdown': {
      const cfg = loadConfig(values.config);
      const s = await import('./sim/simctl.js').then((m) => m.resolveDevice(cfg.device));
      await shutdown(s.udid);
      info(`shut down ${s.name}`);
      return 0;
    }

    default:
      console.error(`unknown command "${cmd}"\n`);
      console.log(HELP);
      return 1;
  }
}

main(process.argv.slice(2)).then(
  (code) => process.exit(code),
  (e: unknown) => {
    console.error(c.red(`error: ${e instanceof Error ? e.message : String(e)}`));
    process.exit(1);
  },
);
