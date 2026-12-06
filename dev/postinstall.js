import { execFileSync, spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';

// Apply the upstream Web A patch on both npm 11 and 12, including repeated installs.
const patchArgs = ['apply', '--no-index', '--directory=node_modules/temml'];
const patchFile = 'patches/temml@0.14.0.patch';
if (spawnSync('git', [...patchArgs, '--reverse', '--check', patchFile]).status !== 0) {
  execFileSync('git', [...patchArgs, patchFile], { stdio: 'inherit' });
}
rmSync('.cache', { recursive: true, force: true });
