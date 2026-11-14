import fs from 'node:fs';
import path from 'node:path';

export type FrameworkType = 'next' | 'laravel' | 'react-vite';

export interface FrameworkConfig {
  framework: FrameworkType;
  style: 'glassmorphism';
  tailwind: {
    config: string;
    css: string;
  };
  aliases: {
    components: string;
    utils: string;
    ui: string;
  };
  resolvedPaths: {
    ui: string;
    utils: string;
    css: string;
    themeCss: string;
  };
}

export function detectFramework(cwd: string = process.cwd()): FrameworkType {
  // Check Laravel
  if (fs.existsSync(path.join(cwd, 'composer.json')) || fs.existsSync(path.join(cwd, 'artisan'))) {
    return 'laravel';
  }

  // Check Next.js
  if (
    fs.existsSync(path.join(cwd, 'next.config.js')) ||
    fs.existsSync(path.join(cwd, 'next.config.mjs')) ||
    fs.existsSync(path.join(cwd, 'next.config.ts'))
  ) {
    return 'next';
  }

  // Default to React Vite
  return 'react-vite';
}

export function getFrameworkPreset(cwd: string, framework?: FrameworkType): FrameworkConfig {
  const fw = framework || detectFramework(cwd);
  const hasSrc = fs.existsSync(path.join(cwd, 'src'));

  if (fw === 'laravel') {
    return {
      framework: 'laravel',
      style: 'glassmorphism',
      tailwind: {
        config: fs.existsSync(path.join(cwd, 'tailwind.config.ts'))
          ? 'tailwind.config.ts'
          : 'tailwind.config.js',
        css: 'resources/css/app.css',
      },
      aliases: {
        components: '@/components',
        utils: '@/utils/cn',
        ui: '@/components/ui',
      },
      resolvedPaths: {
        ui: path.join(cwd, 'resources/js/components/ui'),
        utils: path.join(cwd, 'resources/js/utils/cn.ts'),
        css: path.join(cwd, 'resources/css/app.css'),
        themeCss: path.join(cwd, 'resources/css/glass-theme.css'),
      },
    };
  }

  if (fw === 'next') {
    const cssRel = hasSrc ? 'src/app/globals.css' : 'app/globals.css';
    const uiRel = hasSrc ? 'src/components/ui' : 'components/ui';
    const utilsRel = hasSrc ? 'src/lib/utils.ts' : 'lib/utils.ts';
    const themeRel = hasSrc ? 'src/app/glass-theme.css' : 'app/glass-theme.css';

    return {
      framework: 'next',
      style: 'glassmorphism',
      tailwind: {
        config: fs.existsSync(path.join(cwd, 'tailwind.config.ts'))
          ? 'tailwind.config.ts'
          : 'tailwind.config.js',
        css: cssRel,
      },
      aliases: {
        components: '@/components',
        utils: '@/lib/utils',
        ui: '@/components/ui',
      },
      resolvedPaths: {
        ui: path.join(cwd, uiRel),
        utils: path.join(cwd, utilsRel),
        css: path.join(cwd, cssRel),
        themeCss: path.join(cwd, themeRel),
      },
    };
  }

  // react-vite
  const cssRel = fs.existsSync(path.join(cwd, 'src/styles/globals.css'))
    ? 'src/styles/globals.css'
    : 'src/index.css';
  const uiRel = 'src/components/ui';
  const utilsRel = 'src/utils/cn.ts';
  const themeRel = 'src/styles/glass-theme.css';

  return {
    framework: 'react-vite',
    style: 'glassmorphism',
    tailwind: {
      config: fs.existsSync(path.join(cwd, 'tailwind.config.ts'))
        ? 'tailwind.config.ts'
        : 'tailwind.config.js',
      css: cssRel,
    },
    aliases: {
      components: '@/components',
      utils: '@/utils/cn',
      ui: '@/components/ui',
    },
    resolvedPaths: {
      ui: path.join(cwd, uiRel),
      utils: path.join(cwd, utilsRel),
      css: path.join(cwd, cssRel),
      themeCss: path.join(cwd, themeRel),
    },
  };
}

export function loadComponentsConfig(cwd: string = process.cwd()): FrameworkConfig | null {
  const configPath = path.join(cwd, 'components.json');
  if (!fs.existsSync(configPath)) {
    return null;
  }

  try {
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    const fw = raw.framework || detectFramework(cwd);
    const preset = getFrameworkPreset(cwd, fw);

    // Merge custom aliases or paths if set
    return {
      ...preset,
      framework: fw,
      tailwind: {
        ...preset.tailwind,
        ...(raw.tailwind || {}),
      },
      aliases: {
        ...preset.aliases,
        ...(raw.aliases || {}),
      },
    };
  } catch {
    return null;
  }
}

