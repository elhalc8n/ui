import fs from 'node:fs';
import path from 'node:path';
import { FrameworkType, getFrameworkPreset, detectFramework } from '../utils/framework';
import { installDependencies } from '../utils/pm';
import { REGISTRY } from '../registry/components';

export interface InitOptions {
  cwd?: string;
  framework?: FrameworkType;
  yes?: boolean;
  skipInstall?: boolean;
}

export function runInit(options: InitOptions = {}) {
  const cwd = options.cwd || process.cwd();
  const detected = options.framework || detectFramework(cwd);
  const preset = getFrameworkPreset(cwd, detected);

  console.log(`\n✨ Initializing @elhalc8n/ui (Modern Glassmorphism) for ${preset.framework.toUpperCase()}...`);

  // 1. Write components.json
  const componentsJsonPath = path.join(cwd, 'components.json');
  const componentsJsonData = {
    $schema: 'https://elhalc8n.github.io/ui/schema.json',
    style: preset.style,
    framework: preset.framework,
    tailwind: preset.tailwind,
    aliases: preset.aliases,
  };

  fs.writeFileSync(componentsJsonPath, JSON.stringify(componentsJsonData, null, 2), 'utf-8');
  console.log(`  ✔ Created components.json`);

  // 2. Ensure utils/cn.ts exists
  const utilsPath = preset.resolvedPaths.utils;
  fs.mkdirSync(path.dirname(utilsPath), { recursive: true });
  if (!fs.existsSync(utilsPath)) {
    const cnContent = REGISTRY['cn']?.content || `import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
`;
    fs.writeFileSync(utilsPath, cnContent, 'utf-8');
    console.log(`  ✔ Created ${path.relative(cwd, utilsPath)}`);
  } else {
    console.log(`  ✔ Found existing utils at ${path.relative(cwd, utilsPath)}`);
  }

  // 3. Write glass-theme.css
  const themeCssPath = preset.resolvedPaths.themeCss;
  fs.mkdirSync(path.dirname(themeCssPath), { recursive: true });
  const themeContent = REGISTRY['glass-theme']?.content || '';
  fs.writeFileSync(themeCssPath, themeContent, 'utf-8');
  console.log(`  ✔ Created ${path.relative(cwd, themeCssPath)}`);

  // 4. Inject @import into main css file if present
  const mainCssPath = preset.resolvedPaths.css;
  if (fs.existsSync(mainCssPath)) {
    let mainCss = fs.readFileSync(mainCssPath, 'utf-8');
    const relativeTheme = './' + path.relative(path.dirname(mainCssPath), themeCssPath);
    const importStatement = `@import "${relativeTheme}";\n`;

    if (!mainCss.includes(relativeTheme) && !mainCss.includes('glass-theme.css')) {
      mainCss = importStatement + mainCss;
      fs.writeFileSync(mainCssPath, mainCss, 'utf-8');
      console.log(`  ✔ Linked glass-theme.css to ${path.relative(cwd, mainCssPath)}`);
    } else {
      console.log(`  ✔ glass-theme.css already imported in ${path.relative(cwd, mainCssPath)}`);
    }
  } else {
    // If main CSS doesn't exist yet, create it with Tailwind directives + theme import
    fs.mkdirSync(path.dirname(mainCssPath), { recursive: true });
    const initialCss = `@tailwind base;
@tailwind components;
@tailwind utilities;

@import "./glass-theme.css";
`;
    fs.writeFileSync(mainCssPath, initialCss, 'utf-8');
    console.log(`  ✔ Created ${path.relative(cwd, mainCssPath)}`);
  }

  // 5. Ensure UI directory exists
  fs.mkdirSync(preset.resolvedPaths.ui, { recursive: true });

  // 6. Install core dependencies
  installDependencies(['clsx', 'tailwind-merge', 'lucide-react'], cwd, options.skipInstall);

  console.log(`\n🎉 Project initialized successfully!`);
  console.log(`\nNext steps:`);
  console.log(`  • Run \`npx @elhalc8n/ui add glass-button\` to add your first component.`);
  console.log(`  • Run \`npx @elhalc8n/ui list\` to see all available components.\n`);
}
