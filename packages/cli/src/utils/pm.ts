import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

export type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun';

export function detectPackageManager(cwd: string = process.cwd()): PackageManager {
  if (fs.existsSync(path.join(cwd, 'pnpm-lock.yaml'))) return 'pnpm';
  if (fs.existsSync(path.join(cwd, 'yarn.lock'))) return 'yarn';
  if (fs.existsSync(path.join(cwd, 'bun.lockb')) || fs.existsSync(path.join(cwd, 'bun.lock'))) return 'bun';
  return 'npm';
}

export function installDependencies(
  packages: string[],
  cwd: string = process.cwd(),
  skipInstall: boolean = false
): boolean {
  if (!packages.length || skipInstall) return true;

  const pkgJsonPath = path.join(cwd, 'package.json');
  if (!fs.existsSync(pkgJsonPath)) {
    console.warn(`[elhalc8n-ui] Warning: package.json not found in ${cwd}. Skipping dependency installation.`);
    return false;
  }

  try {
    const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf-8'));
    const allDeps = {
      ...(pkg.dependencies || {}),
      ...(pkg.devDependencies || {}),
      ...(pkg.peerDependencies || {}),
    };

    const toInstall = packages.filter((p) => !allDeps[p]);
    if (toInstall.length === 0) {
      return true; // Already installed
    }

    const pm = detectPackageManager(cwd);
    let cmd = '';

    switch (pm) {
      case 'pnpm':
        cmd = `pnpm add ${toInstall.join(' ')}`;
        break;
      case 'yarn':
        cmd = `yarn add ${toInstall.join(' ')}`;
        break;
      case 'bun':
        cmd = `bun add ${toInstall.join(' ')}`;
        break;
      default:
        cmd = `npm install ${toInstall.join(' ')}`;
        break;
    }

    console.log(`\n  📦 Installing dependencies: ${toInstall.join(', ')} using ${pm}...`);
    execSync(cmd, { cwd, stdio: 'inherit', timeout: 30000 });
    return true;
  } catch (err: any) {
    console.warn(`  ⚠️ Could not automatically install dependencies (${err.message})`);
    console.log(`  👉 Please install manually: npm install ${packages.join(' ')}`);
    return false;
  }
}
