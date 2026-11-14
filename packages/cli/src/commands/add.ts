import fs from 'node:fs';
import path from 'node:path';
import { loadComponentsConfig, getFrameworkPreset } from '../utils/framework';
import { runInit } from './init';
import { transformImports } from '../utils/transform';
import { installDependencies } from '../utils/pm';
import { REGISTRY } from '../registry/components';

export interface AddOptions {
  cwd?: string;
  overwrite?: boolean;
  yes?: boolean;
  skipInstall?: boolean;
}

const ALIASES: Record<string, string> = {
  button: 'glass-button',
  card: 'glass-card',
  input: 'glass-input',
  select: 'glass-select',
  badge: 'glass-badge',
  modal: 'glass-modal',
  drawer: 'glass-drawer',
  tabs: 'glass-tabs',
  dropdown: 'glass-dropdown',
  sidebar: 'app-sidebar',
  navbar: 'top-navbar',
  topbar: 'top-navbar',
  breadcrumb: 'breadcrumb-trail',
  command: 'command-palette',
  notification: 'notification-popover',
  user: 'user-profile-menu',
  metric: 'stat-metric-card',
  chart: 'chart-container',
  table: 'data-table',
  toolbar: 'data-table-toolbar',
  layout: 'dashboard-layout',
  dashboard: 'dashboard-layout',
  auth: 'auth-layout',
};

function normalizeName(input: string): string {
  const clean = input.toLowerCase().trim();
  return ALIASES[clean] || clean;
}

export function runAdd(componentNames: string[], options: AddOptions = {}) {
  const cwd = options.cwd || process.cwd();

  if (!componentNames.length) {
    console.error('❌ Error: Please specify at least one component to add.');
    console.log('   Example: npx @elhalc8n/ui add glass-button glass-card');
    return;
  }

  // Load config or auto-init
  let config = loadComponentsConfig(cwd);
  if (!config) {
    console.log('ℹ️  No components.json found. Running auto-initialization first...');
    runInit({ cwd, skipInstall: options.skipInstall });
    config = loadComponentsConfig(cwd) || getFrameworkPreset(cwd);
  }

  // Resolve all requested components and their registry dependencies
  const resolvedToInstall = new Set<string>();
  const extraNpmDeps = new Set<string>();

  function collectComponent(name: string) {
    const normalized = normalizeName(name);
    const item = REGISTRY[normalized];

    if (!item) {
      console.warn(`⚠️ Warning: Component "${name}" not found in @elhalc8n/ui registry.`);
      return;
    }

    if (resolvedToInstall.has(normalized)) return;
    resolvedToInstall.add(normalized);

    // Collect npm deps
    for (const dep of item.dependencies) {
      if (dep !== 'react' && dep !== 'react-dom') {
        extraNpmDeps.add(dep);
      }
    }

    // Recursively collect registry dependencies
    for (const regDep of item.registryDependencies) {
      collectComponent(regDep);
    }
  }

  for (const name of componentNames) {
    collectComponent(name);
  }

  if (resolvedToInstall.size === 0) {
    console.error('❌ No valid components found to install.');
    return;
  }

  console.log(`\n🚀 Installing ${resolvedToInstall.size} component(s) to ${path.relative(cwd, config.resolvedPaths.ui)}:`);

  fs.mkdirSync(config.resolvedPaths.ui, { recursive: true });

  for (const compKey of resolvedToInstall) {
    const item = REGISTRY[compKey];
    if (!item) continue;

    // Special items handled during init
    if (compKey === 'cn' || compKey === 'glass-theme') continue;

    const targetFile = path.join(config.resolvedPaths.ui, item.file);

    if (fs.existsSync(targetFile) && !options.overwrite) {
      console.log(`  ℹ️  ${item.file} already exists (use --overwrite to replace)`);
      continue;
    }

    const transformed = transformImports(item.content, config);
    fs.writeFileSync(targetFile, transformed, 'utf-8');
    console.log(`  ✔ Created ${path.relative(cwd, targetFile)}`);
  }

  // Install any extra npm dependencies
  if (extraNpmDeps.size > 0) {
    installDependencies(Array.from(extraNpmDeps), cwd, options.skipInstall);
  }

  console.log(`\n✅ Done! Component(s) ready to import in your ${config.framework} application.`);
  console.log(`   Example: import { ${getExportExample(Array.from(resolvedToInstall)[0])} } from "${config.aliases.ui}/${Array.from(resolvedToInstall)[0]}";\n`);
}

function getExportExample(componentKey: string): string {
  if (!componentKey) return 'GlassButton';
  // convert kebab-case to PascalCase
  return componentKey
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
}
