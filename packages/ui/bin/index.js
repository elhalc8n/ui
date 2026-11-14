#!/usr/bin/env node

// src/commands/init.ts
import fs3 from "fs";
import path3 from "path";

// src/utils/framework.ts
import fs from "fs";
import path from "path";
function detectFramework(cwd = process.cwd()) {
  if (fs.existsSync(path.join(cwd, "composer.json")) || fs.existsSync(path.join(cwd, "artisan"))) {
    return "laravel";
  }
  if (fs.existsSync(path.join(cwd, "next.config.js")) || fs.existsSync(path.join(cwd, "next.config.mjs")) || fs.existsSync(path.join(cwd, "next.config.ts"))) {
    return "next";
  }
  return "react-vite";
}
function getFrameworkPreset(cwd, framework) {
  const fw = framework || detectFramework(cwd);
  const hasSrc = fs.existsSync(path.join(cwd, "src"));
  if (fw === "laravel") {
    return {
      framework: "laravel",
      style: "glassmorphism",
      tailwind: {
        config: fs.existsSync(path.join(cwd, "tailwind.config.ts")) ? "tailwind.config.ts" : "tailwind.config.js",
        css: "resources/css/app.css"
      },
      aliases: {
        components: "@/components",
        utils: "@/utils/cn",
        ui: "@/components/ui"
      },
      resolvedPaths: {
        ui: path.join(cwd, "resources/js/components/ui"),
        utils: path.join(cwd, "resources/js/utils/cn.ts"),
        css: path.join(cwd, "resources/css/app.css"),
        themeCss: path.join(cwd, "resources/css/glass-theme.css")
      }
    };
  }
  if (fw === "next") {
    const cssRel2 = hasSrc ? "src/app/globals.css" : "app/globals.css";
    const uiRel2 = hasSrc ? "src/components/ui" : "components/ui";
    const utilsRel2 = hasSrc ? "src/lib/utils.ts" : "lib/utils.ts";
    const themeRel2 = hasSrc ? "src/app/glass-theme.css" : "app/glass-theme.css";
    return {
      framework: "next",
      style: "glassmorphism",
      tailwind: {
        config: fs.existsSync(path.join(cwd, "tailwind.config.ts")) ? "tailwind.config.ts" : "tailwind.config.js",
        css: cssRel2
      },
      aliases: {
        components: "@/components",
        utils: "@/lib/utils",
        ui: "@/components/ui"
      },
      resolvedPaths: {
        ui: path.join(cwd, uiRel2),
        utils: path.join(cwd, utilsRel2),
        css: path.join(cwd, cssRel2),
        themeCss: path.join(cwd, themeRel2)
      }
    };
  }
  const cssRel = fs.existsSync(path.join(cwd, "src/styles/globals.css")) ? "src/styles/globals.css" : "src/index.css";
  const uiRel = "src/components/ui";
  const utilsRel = "src/utils/cn.ts";
  const themeRel = "src/styles/glass-theme.css";
  return {
    framework: "react-vite",
    style: "glassmorphism",
    tailwind: {
      config: fs.existsSync(path.join(cwd, "tailwind.config.ts")) ? "tailwind.config.ts" : "tailwind.config.js",
      css: cssRel
    },
    aliases: {
      components: "@/components",
      utils: "@/utils/cn",
      ui: "@/components/ui"
    },
    resolvedPaths: {
      ui: path.join(cwd, uiRel),
      utils: path.join(cwd, utilsRel),
      css: path.join(cwd, cssRel),
      themeCss: path.join(cwd, themeRel)
    }
  };
}
function loadComponentsConfig(cwd = process.cwd()) {
  const configPath = path.join(cwd, "components.json");
  if (!fs.existsSync(configPath)) {
    return null;
  }
  try {
    const raw = JSON.parse(fs.readFileSync(configPath, "utf-8"));
    const fw = raw.framework || detectFramework(cwd);
    const preset = getFrameworkPreset(cwd, fw);
    return {
      ...preset,
      framework: fw,
      tailwind: {
        ...preset.tailwind,
        ...raw.tailwind || {}
      },
      aliases: {
        ...preset.aliases,
        ...raw.aliases || {}
      }
    };
  } catch {
    return null;
  }
}

// src/utils/pm.ts
import fs2 from "fs";
import path2 from "path";
import { execSync } from "child_process";
function detectPackageManager(cwd = process.cwd()) {
  if (fs2.existsSync(path2.join(cwd, "pnpm-lock.yaml"))) return "pnpm";
  if (fs2.existsSync(path2.join(cwd, "yarn.lock"))) return "yarn";
  if (fs2.existsSync(path2.join(cwd, "bun.lockb")) || fs2.existsSync(path2.join(cwd, "bun.lock"))) return "bun";
  return "npm";
}
function installDependencies(packages, cwd = process.cwd(), skipInstall = false) {
  if (!packages.length || skipInstall) return true;
  const pkgJsonPath = path2.join(cwd, "package.json");
  if (!fs2.existsSync(pkgJsonPath)) {
    console.warn(`[elhalc8n-ui] Warning: package.json not found in ${cwd}. Skipping dependency installation.`);
    return false;
  }
  try {
    const pkg = JSON.parse(fs2.readFileSync(pkgJsonPath, "utf-8"));
    const allDeps = {
      ...pkg.dependencies || {},
      ...pkg.devDependencies || {},
      ...pkg.peerDependencies || {}
    };
    const toInstall = packages.filter((p) => !allDeps[p]);
    if (toInstall.length === 0) {
      return true;
    }
    const pm = detectPackageManager(cwd);
    let cmd = "";
    switch (pm) {
      case "pnpm":
        cmd = `pnpm add ${toInstall.join(" ")}`;
        break;
      case "yarn":
        cmd = `yarn add ${toInstall.join(" ")}`;
        break;
      case "bun":
        cmd = `bun add ${toInstall.join(" ")}`;
        break;
      default:
        cmd = `npm install ${toInstall.join(" ")}`;
        break;
    }
    console.log(`
  \u{1F4E6} Installing dependencies: ${toInstall.join(", ")} using ${pm}...`);
    execSync(cmd, { cwd, stdio: "inherit", timeout: 3e4 });
    return true;
  } catch (err) {
    console.warn(`  \u26A0\uFE0F Could not automatically install dependencies (${err.message})`);
    console.log(`  \u{1F449} Please install manually: npm install ${packages.join(" ")}`);
    return false;
  }
}

// src/registry/components.ts
var REGISTRY = {
  "glass-badge": {
    "name": "glass-badge",
    "category": "primitives",
    "file": "glass-badge.tsx",
    "dependencies": [],
    "registryDependencies": [],
    "content": "import React, { forwardRef } from 'react';\nimport { cn } from '../utils/cn';\n\nexport interface GlassBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {\n  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'outline';\n  size?: 'sm' | 'md';\n  withDot?: boolean;\n}\n\nexport const GlassBadge = forwardRef<HTMLSpanElement, GlassBadgeProps>(\n  (\n    {\n      className,\n      variant = 'default',\n      size = 'md',\n      withDot = false,\n      children,\n      ...props\n    },\n    ref\n  ) => {\n    const variantClasses = {\n      default:\n        'bg-slate-100/80 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border-slate-200/60 dark:border-white/10',\n      primary:\n        'bg-indigo-50/80 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800/40',\n      success:\n        'bg-emerald-50/80 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/40',\n      warning:\n        'bg-amber-50/80 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/40',\n      danger:\n        'bg-rose-50/80 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/40',\n      outline:\n        'bg-transparent text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700',\n    };\n\n    const dotColors = {\n      default: 'bg-slate-400 dark:bg-slate-500',\n      primary: 'bg-indigo-500',\n      success: 'bg-emerald-500',\n      warning: 'bg-amber-500',\n      danger: 'bg-rose-500',\n      outline: 'bg-slate-400',\n    };\n\n    const sizeClasses = {\n      sm: 'px-2 py-0.5 text-[10px] font-medium rounded-md gap-1',\n      md: 'px-2.5 py-1 text-xs font-medium rounded-lg gap-1.5',\n    };\n\n    return (\n      <span\n        ref={ref}\n        className={cn(\n          'inline-flex items-center backdrop-blur-sm border select-none transition-colors',\n          variantClasses[variant],\n          sizeClasses[size],\n          className\n        )}\n        {...props}\n      >\n        {withDot && (\n          <span\n            className={cn(\n              'w-1.5 h-1.5 rounded-full shrink-0',\n              dotColors[variant]\n            )}\n          />\n        )}\n        {children}\n      </span>\n    );\n  }\n);\n\nGlassBadge.displayName = 'GlassBadge';\n\n"
  },
  "glass-button": {
    "name": "glass-button",
    "category": "primitives",
    "file": "glass-button.tsx",
    "dependencies": [
      "lucide-react"
    ],
    "registryDependencies": [],
    "content": `import React, { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../utils/cn';

export interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'glass' | 'outline' | 'ghost' | 'danger';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'icon';
  loading?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  specular?: boolean;
}

export const GlassButton = forwardRef<HTMLButtonElement, GlassButtonProps>(
  (
    {
      className,
      variant = 'glass',
      size = 'md',
      loading = false,
      disabled,
      iconLeft,
      iconRight,
      specular = false,
      children,
      ...props
    },
    ref
  ) => {
    const variantClasses = {
      primary:
        'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md hover:shadow-indigo-500/25 active:bg-indigo-800 border-transparent',
      secondary:
        'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border-transparent',
      glass:
        'bg-white/65 hover:bg-white/85 dark:bg-slate-900/60 dark:hover:bg-slate-900/85 backdrop-blur-md border-slate-200/80 dark:border-white/10 text-slate-800 dark:text-slate-100 shadow-sm hover:shadow-md',
      outline:
        'bg-transparent hover:bg-white/40 dark:hover:bg-slate-800/40 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200',
      ghost:
        'bg-transparent hover:bg-slate-100/70 dark:hover:bg-slate-800/60 border-transparent text-slate-700 dark:text-slate-300',
      danger:
        'bg-rose-600 hover:bg-rose-700 text-white shadow-md hover:shadow-rose-500/25 active:bg-rose-800 border-transparent',
    };

    const sizeClasses = {
      xs: 'h-7 px-2.5 text-xs rounded-lg gap-1.5',
      sm: 'h-8 px-3 text-xs font-medium rounded-xl gap-1.5',
      md: 'h-10 px-4 text-sm font-medium rounded-xl gap-2',
      lg: 'h-11 px-5 text-base font-medium rounded-xl gap-2.5',
      icon: 'h-9 w-9 rounded-xl p-0 justify-center items-center',
    };

    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={cn(
          'inline-flex items-center justify-center font-medium border transition-all duration-150 select-none outline-none',
          'focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
          variantClasses[variant],
          sizeClasses[size],
          specular && variant === 'glass' && 'glass-specular-border',
          className
        )}
        {...props}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin text-current" />
        ) : (
          iconLeft && <span className="inline-flex shrink-0">{iconLeft}</span>
        )}
        {children && <span>{children}</span>}
        {!loading && iconRight && <span className="inline-flex shrink-0">{iconRight}</span>}
      </button>
    );
  }
);

GlassButton.displayName = 'GlassButton';

`
  },
  "glass-card": {
    "name": "glass-card",
    "category": "primitives",
    "file": "glass-card.tsx",
    "dependencies": [],
    "registryDependencies": [],
    "content": "import React, { forwardRef } from 'react';\nimport { cn } from '../utils/cn';\n\nexport interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {\n  variant?: 'default' | 'subtle' | 'interactive' | 'solid';\n  blur?: 'none' | 'sm' | 'md' | 'lg';\n  glow?: 'none' | 'indigo' | 'cyan' | 'rose' | 'emerald';\n  padding?: 'none' | 'sm' | 'md' | 'lg';\n  specular?: boolean;\n}\n\nexport const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(\n  (\n    {\n      className,\n      variant = 'default',\n      blur = 'sm',\n      glow = 'none',\n      padding = 'md',\n      specular = true,\n      children,\n      ...props\n    },\n    ref\n  ) => {\n    const blurClasses = {\n      none: '',\n      sm: 'backdrop-blur-sm',\n      md: 'backdrop-blur-md',\n      lg: 'backdrop-blur-lg',\n    };\n\n    const variantClasses = {\n      default:\n        'bg-white/60 dark:bg-slate-900/50 border-slate-200/70 dark:border-white/10 shadow-sm dark:shadow-md',\n      subtle:\n        'bg-white/40 dark:bg-slate-900/30 border-slate-200/50 dark:border-white/5 shadow-none',\n      interactive:\n        'bg-white/70 hover:bg-white/85 dark:bg-slate-900/55 dark:hover:bg-slate-900/75 border-slate-200/80 hover:border-slate-300 dark:border-white/10 dark:hover:border-white/20 shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer',\n      solid:\n        'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm',\n    };\n\n    const glowClasses = {\n      none: '',\n      indigo:\n        'hover:shadow-[0_0_25px_rgba(99,102,241,0.2)] dark:hover:shadow-[0_0_30px_rgba(99,102,241,0.25)]',\n      cyan:\n        'hover:shadow-[0_0_25px_rgba(6,182,212,0.2)] dark:hover:shadow-[0_0_30px_rgba(6,182,212,0.25)]',\n      rose:\n        'hover:shadow-[0_0_25px_rgba(244,63,94,0.2)] dark:hover:shadow-[0_0_30px_rgba(244,63,94,0.25)]',\n      emerald:\n        'hover:shadow-[0_0_25px_rgba(16,185,129,0.2)] dark:hover:shadow-[0_0_30px_rgba(16,185,129,0.25)]',\n    };\n\n    const paddingClasses = {\n      none: 'p-0',\n      sm: 'p-3 sm:p-4',\n      md: 'p-5 sm:p-6',\n      lg: 'p-6 sm:p-8',\n    };\n\n    return (\n      <div\n        ref={ref}\n        className={cn(\n          'relative rounded-2xl border text-slate-900 dark:text-slate-100 transition-colors',\n          blurClasses[blur],\n          variantClasses[variant],\n          glowClasses[glow],\n          paddingClasses[padding],\n          specular && 'glass-specular-border',\n          className\n        )}\n        {...props}\n      >\n        {children}\n      </div>\n    );\n  }\n);\n\nGlassCard.displayName = 'GlassCard';\n\nexport const GlassCardHeader = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(\n  ({ className, ...props }, ref) => (\n    <div\n      ref={ref}\n      className={cn('flex flex-col space-y-1.5 pb-4', className)}\n      {...props}\n    />\n  )\n);\nGlassCardHeader.displayName = 'GlassCardHeader';\n\nexport const GlassCardTitle = forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(\n  ({ className, ...props }, ref) => (\n    <h3\n      ref={ref}\n      className={cn(\n        'text-lg font-semibold leading-tight tracking-tight text-slate-900 dark:text-white',\n        className\n      )}\n      {...props}\n    />\n  )\n);\nGlassCardTitle.displayName = 'GlassCardTitle';\n\nexport const GlassCardDescription = forwardRef<\n  HTMLParagraphElement,\n  React.HTMLAttributes<HTMLParagraphElement>\n>(({ className, ...props }, ref) => (\n  <p\n    ref={ref}\n    className={cn('text-sm text-slate-500 dark:text-slate-400', className)}\n    {...props}\n  />\n));\nGlassCardDescription.displayName = 'GlassCardDescription';\n\nexport const GlassCardContent = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(\n  ({ className, ...props }, ref) => (\n    <div ref={ref} className={cn('pt-0', className)} {...props} />\n  )\n);\nGlassCardContent.displayName = 'GlassCardContent';\n\nexport const GlassCardFooter = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(\n  ({ className, ...props }, ref) => (\n    <div\n      ref={ref}\n      className={cn('flex items-center pt-4', className)}\n      {...props}\n    />\n  )\n);\nGlassCardFooter.displayName = 'GlassCardFooter';\n\n"
  },
  "glass-drawer": {
    "name": "glass-drawer",
    "category": "primitives",
    "file": "glass-drawer.tsx",
    "dependencies": [
      "lucide-react"
    ],
    "registryDependencies": [],
    "content": `import React, { useEffect, useCallback } from 'react';
import { X } from 'lucide-react';
import { cn } from '../utils/cn';

export interface GlassDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  position?: 'left' | 'right' | 'top' | 'bottom';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  title?: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  closeOnOverlayClick?: boolean;
  closeOnEsc?: boolean;
  className?: string;
}

export function GlassDrawer({
  isOpen,
  onClose,
  position = 'right',
  size = 'md',
  title,
  description,
  children,
  footer,
  closeOnOverlayClick = true,
  closeOnEsc = true,
  className,
}: GlassDrawerProps) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (closeOnEsc && e.key === 'Escape') {
        onClose();
      }
    },
    [closeOnEsc, onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  const positionClasses = {
    right: 'inset-y-0 right-0 h-full border-l',
    left: 'inset-y-0 left-0 h-full border-r',
    top: 'inset-x-0 top-0 w-full border-b',
    bottom: 'inset-x-0 bottom-0 w-full border-t',
  };

  const horizontalSizeClasses = {
    sm: 'max-w-xs w-full',
    md: 'max-w-md w-full',
    lg: 'max-w-lg w-full',
    xl: 'max-w-2xl w-full',
  };

  const verticalSizeClasses = {
    sm: 'max-h-60 h-full',
    md: 'max-h-96 h-full',
    lg: 'max-h-[70vh] h-full',
    xl: 'max-h-[85vh] h-full',
  };

  const sizeClass =
    position === 'left' || position === 'right'
      ? horizontalSizeClasses[size]
      : verticalSizeClasses[size];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 overflow-hidden"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/40 dark:bg-slate-950/70 backdrop-blur-sm transition-opacity"
        onClick={() => closeOnOverlayClick && onClose()}
      />

      {/* Drawer Surface */}
      <div
        className={cn(
          'fixed z-50 flex flex-col bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl',
          'border-slate-200/80 dark:border-white/10 shadow-2xl transition-transform duration-300',
          positionClasses[position],
          sizeClass,
          className
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200/50 dark:border-white/10">
          <div>
            {title && (
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {title}
              </h3>
            )}
            {description && (
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
            aria-label="Close drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 p-5 overflow-y-auto glass-scrollbar">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="flex items-center justify-end gap-3 p-4 border-t border-slate-200/50 dark:border-white/10 bg-slate-50/50 dark:bg-slate-900/40">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

`
  },
  "glass-dropdown": {
    "name": "glass-dropdown",
    "category": "primitives",
    "file": "glass-dropdown.tsx",
    "dependencies": [],
    "registryDependencies": [],
    "content": `import React, { useState, useRef, useEffect, useCallback } from 'react';
import { cn } from '../utils/cn';

export interface GlassDropdownItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  shortcut?: string;
  disabled?: boolean;
  destructive?: boolean;
  onClick?: () => void;
}

export interface GlassDropdownProps {
  trigger: React.ReactNode;
  items: Array<GlassDropdownItem | 'divider'>;
  align?: 'left' | 'right';
  className?: string;
}

export function GlassDropdown({
  trigger,
  items,
  align = 'right',
  className,
}: GlassDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
      setIsOpen(false);
    }
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleClickOutside, handleKeyDown]);

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <div onClick={() => setIsOpen((prev) => !prev)} className="cursor-pointer">
        {trigger}
      </div>

      {isOpen && (
        <div
          className={cn(
            'absolute z-50 mt-2 min-w-[200px] rounded-2xl p-1.5 shadow-xl transition-all',
            'bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/80 dark:border-white/10',
            'glass-specular-border animate-in fade-in zoom-in-95 duration-150',
            align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left',
            className
          )}
        >
          {items.map((item, idx) => {
            if (item === 'divider') {
              return (
                <div
                  key={\`div-\${idx}\`}
                  className="my-1.5 h-px bg-slate-200/60 dark:bg-white/10"
                />
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                disabled={item.disabled}
                onClick={() => {
                  if (!item.disabled) {
                    item.onClick?.();
                    setIsOpen(false);
                  }
                }}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-xl transition-colors select-none text-left',
                  item.disabled
                    ? 'opacity-40 cursor-not-allowed'
                    : item.destructive
                    ? 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                )}
              >
                <div className="flex items-center gap-2">
                  {item.icon && <span className="w-4 h-4 shrink-0">{item.icon}</span>}
                  <span>{item.label}</span>
                </div>
                {item.shortcut && (
                  <kbd className="text-[10px] font-mono tracking-wider px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500">
                    {item.shortcut}
                  </kbd>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

`
  },
  "glass-input": {
    "name": "glass-input",
    "category": "primitives",
    "file": "glass-input.tsx",
    "dependencies": [],
    "registryDependencies": [],
    "content": `import React, { forwardRef, useId } from 'react';
import { cn } from '../utils/cn';

export interface GlassInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  helperText?: string;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  inputSize?: 'sm' | 'md' | 'lg';
}

export const GlassInput = forwardRef<HTMLInputElement, GlassInputProps>(
  (
    {
      className,
      label,
      error,
      helperText,
      iconLeft,
      iconRight,
      inputSize = 'md',
      id: customId,
      disabled,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = customId || generatedId;

    const sizeClasses = {
      sm: 'h-8 px-3 text-xs rounded-xl',
      md: 'h-10 px-3.5 text-sm rounded-xl',
      lg: 'h-12 px-4 text-base rounded-2xl',
    };

    return (
      <div className="w-full flex flex-col space-y-1.5 text-left">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center w-full">
          {iconLeft && (
            <div className="absolute left-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
              {iconLeft}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            className={cn(
              'w-full bg-white/65 dark:bg-slate-900/60 backdrop-blur-sm border transition-all duration-150',
              'text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500',
              'border-slate-200/80 dark:border-white/10 shadow-sm outline-none',
              'focus:bg-white/90 dark:focus:bg-slate-900/80 focus:border-indigo-500/80 focus:ring-4 focus:ring-indigo-500/15',
              'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-100/50 dark:disabled:bg-slate-800/50',
              sizeClasses[inputSize],
              iconLeft && 'pl-9 sm:pl-10',
              iconRight && 'pr-9 sm:pr-10',
              error &&
                'border-rose-500/80 focus:border-rose-500 focus:ring-rose-500/20 text-rose-900 dark:text-rose-100',
              className
            )}
            {...props}
          />
          {iconRight && (
            <div className="absolute right-3 flex items-center text-slate-400 dark:text-slate-500">
              {iconRight}
            </div>
          )}
        </div>
        {error ? (
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
        ) : helperText ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

GlassInput.displayName = 'GlassInput';

`
  },
  "glass-modal": {
    "name": "glass-modal",
    "category": "primitives",
    "file": "glass-modal.tsx",
    "dependencies": [
      "lucide-react"
    ],
    "registryDependencies": [],
    "content": `import React, { useEffect, useCallback } from 'react';
import { X } from 'lucide-react';
import { cn } from '../utils/cn';

export interface GlassModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  children?: React.ReactNode;
  footer?: React.ReactNode;
  closeOnOverlayClick?: boolean;
  closeOnEsc?: boolean;
  className?: string;
}

export function GlassModal({
  isOpen,
  onClose,
  title,
  description,
  size = 'md',
  children,
  footer,
  closeOnOverlayClick = true,
  closeOnEsc = true,
  className,
}: GlassModalProps) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (closeOnEsc && e.key === 'Escape') {
        onClose();
      }
    },
    [closeOnEsc, onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    full: 'max-w-[95vw] h-[90vh]',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/40 dark:bg-slate-950/70 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
        onClick={() => closeOnOverlayClick && onClose()}
      />

      {/* Modal Surface (Layer 3) */}
      <div
        className={cn(
          'relative w-full overflow-hidden rounded-2xl border text-slate-900 dark:text-slate-100',
          'bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border-slate-200/80 dark:border-white/15',
          'shadow-2xl glass-specular-border z-10 animate-in zoom-in-95 duration-200',
          sizeClasses[size],
          className
        )}
      >
        {/* Header */}
        {(title || description) && (
          <div className="flex items-start justify-between p-6 pb-4 border-b border-slate-200/50 dark:border-white/10">
            <div>
              {title && (
                <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                  {title}
                </h3>
              )}
              {description && (
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 -mr-1 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Content Body */}
        <div className="p-6 overflow-y-auto max-h-[70vh] glass-scrollbar">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="flex items-center justify-end gap-3 p-6 pt-4 border-t border-slate-200/50 dark:border-white/10 bg-slate-50/50 dark:bg-slate-900/40">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

`
  },
  "glass-select": {
    "name": "glass-select",
    "category": "primitives",
    "file": "glass-select.tsx",
    "dependencies": [
      "lucide-react"
    ],
    "registryDependencies": [],
    "content": `import React, { forwardRef, useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../utils/cn';

export interface GlassSelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface GlassSelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: string;
  error?: string;
  helperText?: string;
  options?: GlassSelectOption[];
  selectSize?: 'sm' | 'md' | 'lg';
}

export const GlassSelect = forwardRef<HTMLSelectElement, GlassSelectProps>(
  (
    {
      className,
      label,
      error,
      helperText,
      options,
      selectSize = 'md',
      id: customId,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const selectId = customId || generatedId;

    const sizeClasses = {
      sm: 'h-8 pl-3 pr-8 text-xs rounded-xl',
      md: 'h-10 pl-3.5 pr-10 text-sm rounded-xl',
      lg: 'h-12 pl-4 pr-12 text-base rounded-2xl',
    };

    return (
      <div className="w-full flex flex-col space-y-1.5 text-left">
        {label && (
          <label
            htmlFor={selectId}
            className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center w-full">
          <select
            ref={ref}
            id={selectId}
            disabled={disabled}
            className={cn(
              'w-full appearance-none bg-white/65 dark:bg-slate-900/60 backdrop-blur-sm border transition-all duration-150',
              'text-slate-900 dark:text-slate-100 border-slate-200/80 dark:border-white/10 shadow-sm outline-none cursor-pointer',
              'focus:bg-white/90 dark:focus:bg-slate-900/80 focus:border-indigo-500/80 focus:ring-4 focus:ring-indigo-500/15',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              sizeClasses[selectSize],
              error && 'border-rose-500/80 focus:border-rose-500 focus:ring-rose-500/20',
              className
            )}
            {...props}
          >
            {options
              ? options.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    disabled={opt.disabled}
                    className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    {opt.label}
                  </option>
                ))
              : children}
          </select>
          <div className="absolute right-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>
        {error ? (
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
        ) : helperText ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

GlassSelect.displayName = 'GlassSelect';

`
  },
  "glass-tabs": {
    "name": "glass-tabs",
    "category": "primitives",
    "file": "glass-tabs.tsx",
    "dependencies": [],
    "registryDependencies": [],
    "content": `import React from 'react';
import { cn } from '../utils/cn';

export interface GlassTabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  disabled?: boolean;
}

export interface GlassTabsProps {
  tabs: GlassTabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  variant?: 'segmented' | 'pills' | 'underline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function GlassTabs({
  tabs,
  activeTab,
  onChange,
  variant = 'segmented',
  size = 'md',
  className,
}: GlassTabsProps) {
  const sizeClasses = {
    sm: 'text-xs py-1 px-2.5 rounded-lg gap-1.5',
    md: 'text-sm py-1.5 px-3.5 rounded-xl gap-2',
    lg: 'text-base py-2 px-4 rounded-xl gap-2.5',
  };

  if (variant === 'underline') {
    return (
      <div
        className={cn(
          'flex items-center space-x-6 border-b border-slate-200/60 dark:border-white/10',
          className
        )}
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              disabled={tab.disabled}
              onClick={() => onChange(tab.id)}
              className={cn(
                'relative flex items-center pb-3 font-medium transition-colors outline-none',
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200',
                tab.disabled && 'opacity-40 cursor-not-allowed'
              )}
            >
              {tab.icon && <span className="mr-2">{tab.icon}</span>}
              {tab.label}
              {tab.badge && <span className="ml-2">{tab.badge}</span>}
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400 rounded-full animate-in fade-in" />
              )}
            </button>
          );
        })}
      </div>
    );
  }

  // segmented or pills variant
  return (
    <div
      className={cn(
        'inline-flex items-center p-1 rounded-2xl backdrop-blur-md border border-slate-200/80 dark:border-white/10',
        variant === 'segmented'
          ? 'bg-slate-200/50 dark:bg-slate-900/60 shadow-inner'
          : 'bg-white/60 dark:bg-slate-900/40 shadow-sm',
        className
      )}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            disabled={tab.disabled}
            onClick={() => onChange(tab.id)}
            className={cn(
              'inline-flex items-center justify-center font-medium transition-all duration-150 select-none outline-none',
              sizeClasses[size],
              isActive
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm border border-slate-200/60 dark:border-white/10 font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200',
              tab.disabled && 'opacity-40 cursor-not-allowed'
            )}
          >
            {tab.icon && <span>{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.badge && <span>{tab.badge}</span>}
          </button>
        );
      })}
    </div>
  );
}

`
  },
  "app-sidebar": {
    "name": "app-sidebar",
    "category": "navigation",
    "file": "app-sidebar.tsx",
    "dependencies": [],
    "registryDependencies": [],
    "content": `import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LayoutDashboard,
} from 'lucide-react';
import { cn } from '../utils/cn';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon?: React.ReactNode;
  badge?: string | number;
  badgeVariant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  children?: Array<{
    id: string;
    label: string;
    href: string;
    icon?: React.ReactNode;
  }>;
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

export interface AppSidebarProps {
  sections: NavSection[];
  currentPath?: string;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  renderLink?: (props: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => React.ReactNode;
  logo?: React.ReactNode;
  appName?: string;
  footer?: React.ReactNode;
  showToggle?: boolean;
  className?: string;
}

export function AppSidebar({
  sections,
  currentPath = '/',
  collapsed: controlledCollapsed,
  onCollapsedChange,
  renderLink,
  logo,
  appName = 'GlassAdmin',
  footer,
  showToggle = true,
  className,
}: AppSidebarProps) {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const [openSubmenus, setOpenSubmenus] = useState<Record<string, boolean>>({});

  const isCollapsed =
    controlledCollapsed !== undefined ? controlledCollapsed : internalCollapsed;

  const toggleCollapsed = () => {
    const next = !isCollapsed;
    if (onCollapsedChange) {
      onCollapsedChange(next);
    } else {
      setInternalCollapsed(next);
    }
  };

  const toggleSubmenu = (id: string) => {
    setOpenSubmenus((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const defaultRenderLink = ({
    href,
    children,
    className: linkClass,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <a href={href} className={linkClass}>
      {children}
    </a>
  );

  const linkRenderer = renderLink || defaultRenderLink;

  return (
    <aside
      className={cn(
        'relative flex flex-col h-screen select-none transition-[width] duration-300 ease-in-out z-30 shrink-0',
        'bg-white/75 dark:bg-slate-900/70 backdrop-blur-md border-r border-slate-200/70 dark:border-white/10 shadow-sm dark:shadow-xl',
        isCollapsed ? 'w-[72px]' : 'w-64',
        className
      )}
    >
      {/* Edge Toggle Floating Pill Button */}
      {showToggle && (
        <button
          type="button"
          onClick={toggleCollapsed}
          className={cn(
            'absolute -right-3 top-5 z-40 w-6 h-6 rounded-full flex items-center justify-center',
            'bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/15',
            'text-slate-500 hover:text-slate-900 dark:hover:text-white shadow-md',
            'transition-all duration-150 hover:scale-110 active:scale-95'
          )}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight className="w-3.5 h-3.5" />
          ) : (
            <ChevronLeft className="w-3.5 h-3.5" />
          )}
        </button>
      )}

      {/* Brand Header */}
      <div
        className={cn(
          'relative flex items-center h-16 border-b border-slate-200/50 dark:border-white/10 transition-all duration-300',
          isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
        )}
      >
        <div className="flex items-center gap-3 overflow-hidden min-w-0">
          <div className="shrink-0 flex items-center justify-center">
            {logo || (
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
                <LayoutDashboard className="w-5 h-5" />
              </div>
            )}
          </div>
          {!isCollapsed && (
            <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white truncate">
              {appName}
            </span>
          )}
        </div>
      </div>

      {/* Nav Items List */}
      <div className="flex-1 px-2.5 py-4 space-y-4 overflow-y-auto glass-scrollbar overflow-x-hidden">
        {sections.map((section, secIdx) => (
          <div key={secIdx} className="space-y-1">
            {section.title && (
              isCollapsed ? (
                <div className="my-2.5 flex justify-center" title={section.title}>
                  <div className="w-5 h-px bg-slate-200/70 dark:bg-white/10" />
                </div>
              ) : (
                <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider uppercase text-slate-400 dark:text-slate-500 truncate">
                  {section.title}
                </p>
              )
            )}

            {section.items.map((item) => {
              const isActive = currentPath === item.href;
              const hasChildren = item.children && item.children.length > 0;
              const isSubmenuOpen = !!openSubmenus[item.id];

              // Expandable submenu in expanded state
              if (hasChildren && !isCollapsed) {
                return (
                  <div key={item.id} className="space-y-1">
                    <button
                      type="button"
                      onClick={() => toggleSubmenu(item.id)}
                      className={cn(
                        'w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-xl transition-colors',
                        'text-slate-600 dark:text-slate-300 hover:bg-slate-100/70 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-5 h-5 flex items-center justify-center shrink-0 text-current">
                          {item.icon}
                        </div>
                        <span className="truncate">{item.label}</span>
                      </div>
                      <ChevronDown
                        className={cn(
                          'w-4 h-4 transition-transform duration-200 text-slate-400 shrink-0',
                          isSubmenuOpen && 'transform rotate-180'
                        )}
                      />
                    </button>

                    {isSubmenuOpen && (
                      <div className="pl-8 pr-2 space-y-1 pt-0.5">
                        {item.children?.map((sub) => {
                          const isSubActive = currentPath === sub.href;
                          return (
                            <div key={sub.id}>
                              {linkRenderer({
                                href: sub.href,
                                className: cn(
                                  'flex items-center px-3 py-1.5 text-xs font-medium rounded-lg transition-colors truncate',
                                  isSubActive
                                    ? 'bg-indigo-50/80 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-semibold'
                                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                ),
                                children: sub.label,
                              })}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              // Standard Nav Item (and collapsed parent with children)
              return (
                <div key={item.id} className="relative group">
                  {linkRenderer({
                    href: item.href,
                    className: cn(
                      'flex items-center rounded-xl font-medium transition-all duration-150 select-none relative',
                      isCollapsed
                        ? 'w-10 h-10 mx-auto justify-center p-0'
                        : 'w-full gap-3 px-3 py-2 text-xs',
                      isActive
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/70 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                    ),
                    children: (
                      <>
                        <div className="w-5 h-5 flex items-center justify-center shrink-0">
                          {item.icon}
                        </div>

                        {!isCollapsed && (
                          <span className="flex-1 truncate">{item.label}</span>
                        )}

                        {!isCollapsed && item.badge !== undefined && (
                          <span
                            className={cn(
                              'text-[10px] px-2 py-0.5 rounded-full font-semibold shrink-0',
                              isActive
                                ? 'bg-white/20 text-white'
                                : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                            )}
                          >
                            {item.badge}
                          </span>
                        )}

                        {/* Collapsed Status Dot */}
                        {isCollapsed && item.badge !== undefined && (
                          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-400 ring-2 ring-white dark:ring-slate-900" />
                        )}
                      </>
                    ),
                  })}

                  {/* Floating Glass Tooltip when sidebar is collapsed */}
                  {isCollapsed && (
                    <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1.5 rounded-xl bg-slate-900/95 dark:bg-slate-800/95 text-white text-xs font-medium shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none whitespace-nowrap z-50 backdrop-blur-md border border-white/15 flex items-center gap-2">
                      <span>{item.label}</span>
                      {item.badge !== undefined && (
                        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500 text-white">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer Area */}
      {footer && (
        <div
          className={cn(
            'border-t border-slate-200/50 dark:border-white/10 transition-all duration-300',
            isCollapsed ? 'p-2 flex justify-center' : 'p-3'
          )}
        >
          {footer}
        </div>
      )}
    </aside>
  );
}
`
  },
  "breadcrumb-trail": {
    "name": "breadcrumb-trail",
    "category": "navigation",
    "file": "breadcrumb-trail.tsx",
    "dependencies": [
      "lucide-react"
    ],
    "registryDependencies": [],
    "content": `import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '../utils/cn';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ReactNode;
}

export interface BreadcrumbTrailProps {
  items: BreadcrumbItem[];
  renderLink?: (props: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => React.ReactNode;
  showHome?: boolean;
  homeHref?: string;
  className?: string;
}

export function BreadcrumbTrail({
  items,
  renderLink,
  showHome = true,
  homeHref = '/',
  className,
}: BreadcrumbTrailProps) {
  const defaultRenderLink = ({
    href,
    children,
    className: linkClass,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <a href={href} className={linkClass}>
      {children}
    </a>
  );

  const linkRenderer = renderLink || defaultRenderLink;

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn('flex items-center text-xs font-medium text-slate-500 dark:text-slate-400', className)}
    >
      <ol className="flex items-center space-x-2">
        {showHome && (
          <li className="flex items-center">
            {linkRenderer({
              href: homeHref,
              className:
                'hover:text-slate-900 dark:hover:text-white transition-colors p-1 rounded-md hover:bg-slate-100/60 dark:hover:bg-slate-800/60',
              children: <Home className="w-3.5 h-3.5" />,
            })}
          </li>
        )}

        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={index} className="flex items-center space-x-2">
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600 shrink-0" />
              {isLast || !item.href ? (
                <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  {item.icon && <span className="shrink-0">{item.icon}</span>}
                  {item.label}
                </span>
              ) : (
                linkRenderer({
                  href: item.href,
                  className:
                    'hover:text-slate-900 dark:hover:text-white transition-colors flex items-center gap-1.5 p-1 rounded-md hover:bg-slate-100/60 dark:hover:bg-slate-800/60',
                  children: (
                    <>
                      {item.icon && <span className="shrink-0">{item.icon}</span>}
                      {item.label}
                    </>
                  ),
                })
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

`
  },
  "command-palette": {
    "name": "command-palette",
    "category": "navigation",
    "file": "command-palette.tsx",
    "dependencies": [
      "lucide-react"
    ],
    "registryDependencies": [],
    "content": `import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Search, Command, ArrowRight } from 'lucide-react';
import { cn } from '../utils/cn';

export interface CommandItem {
  id: string;
  title: string;
  category?: string;
  shortcut?: string;
  icon?: React.ReactNode;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  items: CommandItem[];
  placeholder?: string;
  className?: string;
}

export function CommandPalette({
  isOpen,
  onClose,
  items,
  placeholder = 'Type a command or search...',
  className,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Filter items based on query
  const filteredItems = useMemo(() => {
    if (!query.trim()) return items;
    const lower = query.toLowerCase();
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(lower) ||
        (item.category && item.category.toLowerCase().includes(lower))
    );
  }, [items, query]);

  // Group items by category
  const groupedItems = useMemo(() => {
    const groups: Record<string, CommandItem[]> = {};
    filteredItems.forEach((item) => {
      const cat = item.category || 'General';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    });
    return groups;
  }, [filteredItems]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < filteredItems.length - 1 ? prev + 1 : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev > 0 ? prev - 1 : filteredItems.length - 1
        );
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const selected = filteredItems[selectedIndex];
        if (selected) {
          selected.onSelect();
          onClose();
        }
      }
    },
    [filteredItems, selectedIndex, onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
      setSelectedIndex(0);
      setQuery('');
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  let flatIndex = -1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 sm:pt-28 p-4"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/40 dark:bg-slate-950/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Palette Surface (Layer 3) */}
      <div
        className={cn(
          'relative w-full max-w-xl overflow-hidden rounded-2xl border text-slate-900 dark:text-slate-100',
          'bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border-slate-200/80 dark:border-white/15',
          'shadow-2xl glass-specular-border z-10 animate-in zoom-in-95 duration-150',
          className
        )}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 border-b border-slate-200/60 dark:border-white/10">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 mr-3" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder={placeholder}
            className="w-full h-14 bg-transparent text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none text-slate-900 dark:text-slate-100"
          />
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-mono rounded bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700">
            <Command className="w-2.5 h-2.5" /> ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="p-2 max-h-80 overflow-y-auto glass-scrollbar">
          {filteredItems.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400 dark:text-slate-500">
              No results found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            Object.entries(groupedItems).map(([category, catItems]) => (
              <div key={category} className="mb-2 last:mb-0">
                <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {category}
                </div>
                {catItems.map((item) => {
                  flatIndex += 1;
                  const isCurrent = flatIndex === selectedIndex;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        item.onSelect();
                        onClose();
                      }}
                      onMouseEnter={() => setSelectedIndex(flatIndex)}
                      className={cn(
                        'w-full flex items-center justify-between px-3 py-2.5 text-xs font-medium rounded-xl transition-all duration-100 select-none text-left',
                        isCurrent
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100/70 dark:hover:bg-slate-800/50'
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        {item.icon && (
                          <span
                            className={cn(
                              'w-4 h-4 shrink-0',
                              isCurrent ? 'text-white' : 'text-slate-400'
                            )}
                          >
                            {item.icon}
                          </span>
                        )}
                        <span>{item.title}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.shortcut && (
                          <kbd
                            className={cn(
                              'px-1.5 py-0.5 text-[10px] font-mono rounded border',
                              isCurrent
                                ? 'bg-indigo-700 border-indigo-500 text-indigo-100'
                                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
                            )}
                          >
                            {item.shortcut}
                          </kbd>
                        )}
                        {isCurrent && <ArrowRight className="w-3.5 h-3.5 text-white" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

`
  },
  "notification-popover": {
    "name": "notification-popover",
    "category": "navigation",
    "file": "notification-popover.tsx",
    "dependencies": [
      "lucide-react"
    ],
    "registryDependencies": [
      "glass-button"
    ],
    "content": `import { useState, useRef, useEffect, useCallback } from 'react';
import { Bell, Check, ExternalLink } from 'lucide-react';
import { GlassButton } from '../primitives/glass-button';
import { cn } from '../utils/cn';

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  read?: boolean;
  type?: 'info' | 'success' | 'warning' | 'danger';
  icon?: React.ReactNode;
}

export interface NotificationPopoverProps {
  notifications: NotificationItem[];
  onMarkAllAsRead?: () => void;
  onNotificationClick?: (id: string) => void;
  onViewAll?: () => void;
  align?: 'left' | 'right';
  className?: string;
}

export function NotificationPopover({
  notifications,
  onMarkAllAsRead,
  onNotificationClick,
  onViewAll,
  align = 'right',
  className,
}: NotificationPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
      setIsOpen(false);
    }
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleClickOutside, handleKeyDown]);

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      {/* Bell Trigger Button */}
      <GlassButton
        variant="glass"
        size="icon"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="View notifications"
        className="relative"
      >
        <Bell className="w-4 h-4 text-slate-600 dark:text-slate-300" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
          </span>
        )}
      </GlassButton>

      {/* Popover Card (Layer 3) */}
      {isOpen && (
        <div
          className={cn(
            'absolute z-50 mt-2 w-80 sm:w-96 rounded-2xl shadow-2xl transition-all overflow-hidden',
            'bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/80 dark:border-white/10',
            'glass-specular-border animate-in fade-in zoom-in-95 duration-150',
            align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left',
            className
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200/60 dark:border-white/10 bg-white/40 dark:bg-slate-900/60">
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                Notifications
              </h4>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                  {unreadCount} new
                </span>
              )}
            </div>
            {onMarkAllAsRead && unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllAsRead}
                className="text-[11px] text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1 transition-colors"
              >
                <Check className="w-3 h-3" />
                Mark all read
              </button>
            )}
          </div>

          {/* Notifications List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-200/40 dark:divide-white/5 glass-scrollbar">
            {notifications.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No notifications right now.
              </div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    onNotificationClick?.(item.id);
                  }}
                  className={cn(
                    'flex items-start gap-3 p-3.5 transition-colors cursor-pointer select-none text-left',
                    !item.read
                      ? 'bg-indigo-50/40 dark:bg-indigo-950/20 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/40'
                      : 'hover:bg-slate-100/60 dark:hover:bg-slate-800/40'
                  )}
                >
                  <div className="mt-0.5 shrink-0">
                    {item.icon || (
                      <div
                        className={cn(
                          'w-7 h-7 rounded-lg flex items-center justify-center text-xs border',
                          item.type === 'success' && 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
                          item.type === 'warning' && 'bg-amber-500/10 text-amber-600 border-amber-500/20',
                          item.type === 'danger' && 'bg-rose-500/10 text-rose-600 border-rose-500/20',
                          (!item.type || item.type === 'info') &&
                            'bg-indigo-500/10 text-indigo-600 border-indigo-500/20'
                        )}
                      >
                        <Bell className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </p>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {item.time}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                      {item.description}
                    </p>
                  </div>
                  {!item.read && (
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-1.5" />
                  )}
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {onViewAll && (
            <div className="p-2 border-t border-slate-200/60 dark:border-white/10 bg-white/40 dark:bg-slate-900/60">
              <button
                type="button"
                onClick={() => {
                  onViewAll();
                  setIsOpen(false);
                }}
                className="w-full py-1.5 text-center text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center justify-center gap-1 transition-colors"
              >
                <span>View all activity</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

`
  },
  "top-navbar": {
    "name": "top-navbar",
    "category": "navigation",
    "file": "top-navbar.tsx",
    "dependencies": [
      "lucide-react"
    ],
    "registryDependencies": [],
    "content": `import React from 'react';
import { Menu, Search, Command } from 'lucide-react';
import { cn } from '../utils/cn';

export interface TopNavbarProps {
  breadcrumbs?: React.ReactNode;
  onMenuClick?: () => void;
  onSearchClick?: () => void;
  searchPlaceholder?: string;
  actions?: React.ReactNode;
  userMenu?: React.ReactNode;
  className?: string;
}

export function TopNavbar({
  breadcrumbs,
  onMenuClick,
  onSearchClick,
  searchPlaceholder = 'Quick search (Ctrl+K)...',
  actions,
  userMenu,
  className,
}: TopNavbarProps) {
  return (
    <header
      className={cn(
        'sticky top-0 z-20 flex items-center justify-between h-16 px-4 sm:px-6',
        'bg-white/70 dark:bg-slate-900/65 backdrop-blur-md border-b border-slate-200/70 dark:border-white/10 shadow-sm',
        className
      )}
    >
      {/* Left: Mobile Menu + Breadcrumbs */}
      <div className="flex items-center gap-3">
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            className="p-2 -ml-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors lg:hidden"
            aria-label="Open mobile menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        {breadcrumbs}
      </div>

      {/* Center / Search Action Trigger */}
      {onSearchClick && (
        <div className="hidden md:flex items-center flex-1 max-w-xs mx-4">
          <button
            type="button"
            onClick={onSearchClick}
            className={cn(
              'w-full flex items-center justify-between px-3.5 py-1.5 text-xs rounded-xl border transition-all duration-150',
              'bg-slate-100/80 hover:bg-white dark:bg-slate-800/60 dark:hover:bg-slate-800/90',
              'text-slate-400 hover:text-slate-600 dark:text-slate-400 dark:hover:text-slate-200',
              'border-slate-200/60 dark:border-white/10 shadow-inner'
            )}
          >
            <div className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" />
              <span>{searchPlaceholder}</span>
            </div>
            <kbd className="hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono rounded bg-white dark:bg-slate-700/60 border border-slate-200 dark:border-white/10 shadow-xs">
              <Command className="w-2.5 h-2.5" /> K
            </kbd>
          </button>
        </div>
      )}

      {/* Right: Actions & User Avatar/Menu */}
      <div className="flex items-center gap-2 sm:gap-3">
        {onSearchClick && (
          <button
            type="button"
            onClick={onSearchClick}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors md:hidden"
            aria-label="Search"
          >
            <Search className="w-5 h-5" />
          </button>
        )}
        {actions}
        {userMenu}
      </div>
    </header>
  );
}

`
  },
  "user-profile-menu": {
    "name": "user-profile-menu",
    "category": "navigation",
    "file": "user-profile-menu.tsx",
    "dependencies": [
      "lucide-react"
    ],
    "registryDependencies": [],
    "content": `import { useState, useRef, useEffect, useCallback } from 'react';
import { User, Settings, CreditCard, LogOut, ChevronDown, Shield } from 'lucide-react';
import { cn } from '../utils/cn';

export interface UserProfileInfo {
  name: string;
  email: string;
  avatar?: string;
  role?: string;
}

export interface UserProfileMenuProps {
  user: UserProfileInfo;
  onProfileClick?: () => void;
  onSettingsClick?: () => void;
  onBillingClick?: () => void;
  onSignOut?: () => void;
  align?: 'left' | 'right';
  className?: string;
}

export function UserProfileMenu({
  user,
  onProfileClick,
  onSettingsClick,
  onBillingClick,
  onSignOut,
  align = 'right',
  className,
}: UserProfileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
      setIsOpen(false);
    }
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleClickOutside, handleKeyDown]);

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          'flex items-center gap-2 p-1 rounded-xl transition-all outline-none',
          'hover:bg-slate-100/70 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200'
        )}
      >
        {user.avatar ? (
          <img
            src={user.avatar}
            alt={user.name}
            className="w-8 h-8 rounded-xl object-contain border border-slate-200/60 dark:border-white/10"
          />
        ) : (
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-indigo-700 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-indigo-500/20">
            {initials}
          </div>
        )}
        <div className="hidden md:flex flex-col text-left">
          <span className="text-xs font-semibold leading-tight text-slate-900 dark:text-white">
            {user.name}
          </span>
          {user.role && (
            <span className="text-[10px] text-slate-400 font-medium">
              {user.role}
            </span>
          )}
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
      </button>

      {/* Menu Card (Layer 3) */}
      {isOpen && (
        <div
          className={cn(
            'absolute z-50 mt-2 w-56 rounded-2xl p-1.5 shadow-2xl transition-all',
            'bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/80 dark:border-white/10',
            'glass-specular-border animate-in fade-in zoom-in-95 duration-150',
            align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left',
            className
          )}
        >
          {/* Header Info */}
          <div className="px-3 py-2.5 border-b border-slate-200/60 dark:border-white/10">
            <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
              {user.name}
            </p>
            <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
            {user.role && (
              <div className="mt-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/40">
                <Shield className="w-2.5 h-2.5" />
                <span>{user.role}</span>
              </div>
            )}
          </div>

          {/* Action Links */}
          <div className="py-1 space-y-0.5">
            {onProfileClick && (
              <button
                type="button"
                onClick={() => {
                  onProfileClick();
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>Profile Details</span>
              </button>
            )}

            {onSettingsClick && (
              <button
                type="button"
                onClick={() => {
                  onSettingsClick();
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <Settings className="w-3.5 h-3.5 text-slate-400" />
                <span>Account Settings</span>
              </button>
            )}

            {onBillingClick && (
              <button
                type="button"
                onClick={() => {
                  onBillingClick();
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                <span>Billing & Subscription</span>
              </button>
            )}
          </div>

          {/* Sign Out */}
          {onSignOut && (
            <div className="pt-1 border-t border-slate-200/60 dark:border-white/10">
              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

`
  },
  "chart-container": {
    "name": "chart-container",
    "category": "data-display",
    "file": "chart-container.tsx",
    "dependencies": [],
    "registryDependencies": [
      "glass-card"
    ],
    "content": `import React from 'react';
import { GlassCard } from '../primitives/glass-card';
import { cn } from '../utils/cn';

export interface ChartContainerProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  height?: number | string;
  className?: string;
}

export function ChartContainer({
  title,
  subtitle,
  actions,
  children,
  footer,
  height = 320,
  className,
}: ChartContainerProps) {
  return (
    <GlassCard padding="md" variant="default" className={cn('flex flex-col', className)}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-200/50 dark:border-white/10">
        <div>
          <h3 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2 self-start sm:self-auto">{actions}</div>}
      </div>

      {/* Chart Canvas Area */}
      <div
        className="w-full flex-1 pt-5 flex items-center justify-center relative min-h-[220px]"
        style={{ height: typeof height === 'number' ? \`\${height}px\` : height }}
      >
        {children}
      </div>

      {/* Footer */}
      {footer && (
        <div className="mt-4 pt-3 border-t border-slate-200/50 dark:border-white/10 text-xs text-slate-500">
          {footer}
        </div>
      )}
    </GlassCard>
  );
}

`
  },
  "data-table-toolbar": {
    "name": "data-table-toolbar",
    "category": "data-display",
    "file": "data-table-toolbar.tsx",
    "dependencies": [
      "lucide-react"
    ],
    "registryDependencies": [
      "glass-input"
    ],
    "content": `import React from 'react';
import { Search, X } from 'lucide-react';
import { GlassInput } from '../primitives/glass-input';
import { cn } from '../utils/cn';

export interface DataTableToolbarProps {
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  filters?: React.ReactNode;
  actions?: React.ReactNode;
  selectedCount?: number;
  onClearSelection?: () => void;
  className?: string;
}

export function DataTableToolbar({
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Filter records...',
  filters,
  actions,
  selectedCount = 0,
  onClearSelection,
  className,
}: DataTableToolbarProps) {
  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-4',
        className
      )}
    >
      {/* Left: Search & Filter Elements */}
      <div className="flex flex-1 items-center gap-2">
        {onSearchChange && (
          <div className="w-full sm:max-w-xs">
            <GlassInput
              inputSize="sm"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              iconLeft={<Search className="w-3.5 h-3.5" />}
              iconRight={
                searchValue ? (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    className="p-0.5 rounded hover:bg-slate-200/60 dark:hover:bg-slate-700/60 text-slate-400"
                  >
                    <X className="w-3 h-3" />
                  </button>
                ) : null
              }
            />
          </div>
        )}
        {filters}
      </div>

      {/* Right: Selection info & Action buttons */}
      <div className="flex items-center gap-2 self-end sm:self-auto">
        {selectedCount > 0 && (
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 bg-indigo-50/70 dark:bg-indigo-950/40 px-2.5 py-1.5 rounded-xl border border-indigo-200/60 dark:border-indigo-800/40">
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">
              {selectedCount}
            </span>{' '}
            selected
            {onClearSelection && (
              <button
                type="button"
                onClick={onClearSelection}
                className="text-[11px] underline hover:text-indigo-700 ml-1"
              >
                Clear
              </button>
            )}
          </div>
        )}
        {actions}
      </div>
    </div>
  );
}
`
  },
  "data-table": {
    "name": "data-table",
    "category": "data-display",
    "file": "data-table.tsx",
    "dependencies": [],
    "registryDependencies": [
      "glass-card",
      "glass-button"
    ],
    "content": `import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Loader2,
} from 'lucide-react';
import { GlassCard } from '../primitives/glass-card';
import { GlassButton } from '../primitives/glass-button';
import { cn } from '../utils/cn';

export interface DataTableColumn<T> {
  key: string;
  header: React.ReactNode;
  cell?: (row: T, index: number) => React.ReactNode;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  idField?: keyof T;
  sortColumn?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (columnKey: string) => void;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectRow?: (id: string) => void;
  onSelectAll?: () => void;
  page?: number;
  pageSize?: number;
  totalItems?: number;
  onPageChange?: (newPage: number) => void;
  toolbar?: React.ReactNode;
  loading?: boolean;
  emptyMessage?: React.ReactNode;
  className?: string;
}

export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  idField = 'id' as keyof T,
  sortColumn,
  sortDirection = 'asc',
  onSort,
  selectable = false,
  selectedIds = [],
  onSelectRow,
  onSelectAll,
  page = 1,
  pageSize = 10,
  totalItems,
  onPageChange,
  toolbar,
  loading = false,
  emptyMessage = 'No records found.',
  className,
}: DataTableProps<T>) {
  const total = totalItems !== undefined ? totalItems : data.length;
  const totalPages = Math.ceil(total / pageSize);
  const isAllSelected =
    data.length > 0 &&
    data.every((row) => selectedIds.includes(String(row[idField])));

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <GlassCard padding="md" variant="default" className={cn('flex flex-col', className)}>
      {/* Optional Toolbar */}
      {toolbar}

      {/* Table Container */}
      <div className="relative overflow-x-auto rounded-xl border border-slate-200/60 dark:border-white/10 glass-scrollbar">
        <table className="w-full text-xs text-left border-collapse">
          {/* Header */}
          <thead className="bg-slate-100/70 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 uppercase tracking-wider text-[11px] font-semibold border-b border-slate-200/70 dark:border-white/10">
            <tr>
              {selectable && (
                <th scope="col" className="w-10 px-4 py-3.5">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={onSelectAll}
                    aria-label="Select all rows"
                    className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                </th>
              )}
              {columns.map((col) => {
                const isSorted = sortColumn === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    style={{ width: col.width }}
                    className={cn(
                      'px-4 py-3.5 select-none font-semibold',
                      alignClasses[col.align || 'left'],
                      col.sortable &&
                        'cursor-pointer hover:bg-slate-200/50 dark:hover:bg-slate-700/50 transition-colors'
                    )}
                    onClick={() => col.sortable && onSort?.(col.key)}
                  >
                    <div
                      className={cn(
                        'inline-flex items-center gap-1.5',
                        col.align === 'right' && 'justify-end',
                        col.align === 'center' && 'justify-center'
                      )}
                    >
                      <span>{col.header}</span>
                      {col.sortable && (
                        <span className="text-slate-400">
                          {isSorted ? (
                            sortDirection === 'asc' ? (
                              <ArrowUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                            ) : (
                              <ArrowDown className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                            )
                          ) : (
                            <ArrowUpDown className="w-3.5 h-3.5 opacity-40 hover:opacity-100" />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          {/* Body */}
          <tbody className="divide-y divide-slate-200/50 dark:divide-white/5">
            {loading ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="py-12 text-center text-slate-400"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
                    <span className="text-xs">Loading data...</span>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="py-10 text-center text-slate-400 dark:text-slate-500 text-xs"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, idx) => {
                const rowId = String(row[idField] || idx);
                const isSelected = selectedIds.includes(rowId);

                return (
                  <tr
                    key={rowId}
                    className={cn(
                      'transition-colors duration-100',
                      isSelected
                        ? 'bg-indigo-50/50 dark:bg-indigo-950/30'
                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/30'
                    )}
                  >
                    {selectable && (
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onSelectRow?.(rowId)}
                          aria-label={\`Select row \${rowId}\`}
                          className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn(
                          'px-4 py-3 text-slate-700 dark:text-slate-300 font-normal',
                          alignClasses[col.align || 'left']
                        )}
                      >
                        {col.cell ? col.cell(row, idx) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 text-xs text-slate-500 dark:text-slate-400">
          <div>
            Showing{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {total === 0 ? 0 : (page - 1) * pageSize + 1}
            </span>{' '}
            to{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {Math.min(page * pageSize, total)}
            </span>{' '}
            of{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {total}
            </span>{' '}
            records
          </div>

          <div className="flex items-center gap-1.5">
            <GlassButton
              variant="outline"
              size="xs"
              disabled={page <= 1}
              onClick={() => onPageChange?.(page - 1)}
            >
              <ChevronLeft className="w-3.5 h-3.5 mr-1" /> Previous
            </GlassButton>
            <span className="px-2 font-medium text-slate-700 dark:text-slate-300">
              Page {page} of {totalPages}
            </span>
            <GlassButton
              variant="outline"
              size="xs"
              disabled={page >= totalPages}
              onClick={() => onPageChange?.(page + 1)}
            >
              Next <ChevronRight className="w-3.5 h-3.5 ml-1" />
            </GlassButton>
          </div>
        </div>
      )}
    </GlassCard>
  );
}

`
  },
  "stat-metric-card": {
    "name": "stat-metric-card",
    "category": "data-display",
    "file": "stat-metric-card.tsx",
    "dependencies": [
      "lucide-react"
    ],
    "registryDependencies": [
      "glass-card"
    ],
    "content": `import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { GlassCard } from '../primitives/glass-card';
import { cn } from '../utils/cn';

export interface StatMetricCardProps {
  title: string;
  value: string | number;
  change?: number; // e.g. +14.2 or -5.1
  changeLabel?: string; // e.g. "vs last month"
  icon?: React.ReactNode;
  iconGlow?: 'indigo' | 'cyan' | 'rose' | 'emerald';
  chart?: React.ReactNode;
  className?: string;
}

export function StatMetricCard({
  title,
  value,
  change,
  changeLabel = 'vs last period',
  icon,
  iconGlow = 'indigo',
  chart,
  className,
}: StatMetricCardProps) {
  const isPositive = change !== undefined && change > 0;
  const isNegative = change !== undefined && change < 0;
  const isNeutral = change !== undefined && change === 0;

  const glowColors = {
    indigo: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    cyan: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
    rose: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  };

  return (
    <GlassCard padding="md" variant="default" className={cn('relative overflow-hidden', className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {value}
            </h3>
          </div>
        </div>

        {icon && (
          <div
            className={cn(
              'w-11 h-11 rounded-2xl flex items-center justify-center border shadow-xs',
              glowColors[iconGlow]
            )}
          >
            {icon}
          </div>
        )}
      </div>

      {/* Delta Trend & Comparison */}
      {(change !== undefined || changeLabel) && (
        <div className="mt-4 flex items-center gap-2 text-xs">
          {change !== undefined && (
            <span
              className={cn(
                'inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md font-semibold',
                isPositive &&
                  'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
                isNegative &&
                  'bg-rose-500/10 text-rose-600 dark:text-rose-400',
                isNeutral &&
                  'bg-slate-500/10 text-slate-600 dark:text-slate-400'
              )}
            >
              {isPositive && <TrendingUp className="w-3.5 h-3.5" />}
              {isNegative && <TrendingDown className="w-3.5 h-3.5" />}
              {isNeutral && <Minus className="w-3.5 h-3.5" />}
              {isPositive ? \`+\${change}%\` : \`\${change}%\`}
            </span>
          )}
          {changeLabel && (
            <span className="text-slate-500 dark:text-slate-400 text-[11px]">
              {changeLabel}
            </span>
          )}
        </div>
      )}

      {/* Optional Sparkline / Chart Slot */}
      {chart && <div className="mt-4 pt-2">{chart}</div>}
    </GlassCard>
  );
}

`
  },
  "auth-layout": {
    "name": "auth-layout",
    "category": "layouts",
    "file": "auth-layout.tsx",
    "dependencies": [],
    "registryDependencies": [
      "glass-card"
    ],
    "content": `import React from 'react';
import { GlassCard } from '../primitives/glass-card';
import { cn } from '../utils/cn';

export interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  logo?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export function AuthLayout({
  title,
  subtitle,
  logo,
  children,
  footer,
  className,
}: AuthLayoutProps) {
  return (
    <div className="glass-ambient-canvas flex flex-col justify-center items-center min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-md space-y-6 relative z-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          {logo && <div className="mb-2">{logo}</div>}
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>

        {/* Glass Card Container (Layer 2) */}
        <GlassCard
          padding="lg"
          variant="default"
          glow="indigo"
          className={cn('shadow-xl', className)}
        >
          {children}
        </GlassCard>

        {/* Footer info / links */}
        {footer && (
          <div className="text-center text-xs text-slate-500 dark:text-slate-400">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

`
  },
  "dashboard-layout": {
    "name": "dashboard-layout",
    "category": "layouts",
    "file": "dashboard-layout.tsx",
    "dependencies": [],
    "registryDependencies": [
      "app-sidebar",
      "top-navbar",
      "glass-drawer"
    ],
    "content": `import React, { useState } from 'react';
import { AppSidebar, NavSection } from '../navigation/app-sidebar';
import { TopNavbar } from '../navigation/top-navbar';
import { GlassDrawer } from '../primitives/glass-drawer';
import { cn } from '../utils/cn';

export interface DashboardLayoutProps {
  sections: NavSection[];
  currentPath?: string;
  renderLink?: (props: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => React.ReactNode;
  logo?: React.ReactNode;
  appName?: string;
  breadcrumbs?: React.ReactNode;
  onSearchClick?: () => void;
  topbarActions?: React.ReactNode;
  userMenu?: React.ReactNode;
  sidebarFooter?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function DashboardLayout({
  sections,
  currentPath = '/',
  renderLink,
  logo,
  appName = 'GlassAdmin',
  breadcrumbs,
  onSearchClick,
  topbarActions,
  userMenu,
  sidebarFooter,
  children,
  className,
}: DashboardLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="glass-ambient-canvas flex h-screen overflow-hidden text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar (Layer 1) */}
      <div className="hidden lg:flex shrink-0">
        <AppSidebar
          sections={sections}
          currentPath={currentPath}
          renderLink={renderLink}
          logo={logo}
          appName={appName}
          footer={sidebarFooter}
          collapsed={sidebarCollapsed}
          onCollapsedChange={setSidebarCollapsed}
        />
      </div>

      {/* Mobile Sidebar in Glass Drawer */}
      <GlassDrawer
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        position="left"
        size="sm"
        title={appName}
      >
        <AppSidebar
          sections={sections}
          currentPath={currentPath}
          renderLink={(props) => {
            const childWithClose = React.cloneElement(
              renderLink ? (renderLink(props) as React.ReactElement) : <a {...props} />,
              {
                onClick: () => setMobileMenuOpen(false),
              }
            );
            return childWithClose;
          }}
          logo={logo}
          appName={appName}
          footer={sidebarFooter}
          collapsed={false}
          showToggle={false}
          className="w-full h-full border-none shadow-none bg-transparent"
        />
      </GlassDrawer>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        {/* Top Navbar (Layer 1) */}
        <TopNavbar
          breadcrumbs={breadcrumbs}
          onMenuClick={() => setMobileMenuOpen(true)}
          onSearchClick={onSearchClick}
          actions={topbarActions}
          userMenu={userMenu}
        />

        {/* Content Body */}
        <main
          className={cn(
            'flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 glass-scrollbar',
            className
          )}
        >
          <div className="max-w-7xl mx-auto space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}

`
  },
  "cn": {
    "name": "cn",
    "category": "utils",
    "file": "cn.ts",
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [],
    "content": "import { clsx, type ClassValue } from 'clsx';\nimport { twMerge } from 'tailwind-merge';\n\nexport function cn(...inputs: ClassValue[]): string {\n  return twMerge(clsx(inputs));\n}\n\n"
  },
  "glass-theme": {
    "name": "glass-theme",
    "category": "styles",
    "file": "glass-theme.css",
    "dependencies": [],
    "registryDependencies": [],
    "content": '/**\n * @elhalc8n/ui - Modern Glassmorphism Design Tokens & Utilities\n * Complies with WCAG >= 4.5:1 text contrast and GPU-efficient 60 FPS backdrop rendering.\n */\n\n:root {\n  /* Dynamic Glass Blur Tokens */\n  --elhalc8n-glass-blur-sm: 4px;\n  --elhalc8n-glass-blur-md: 12px;\n  --elhalc8n-glass-blur-lg: 16px;\n  --elhalc8n-glass-blur-xl: 24px;\n\n  /* Specular Highlight Tokens */\n  --elhalc8n-specular-light: rgba(255, 255, 255, 0.6);\n  --elhalc8n-specular-dark: rgba(255, 255, 255, 0.12);\n  --elhalc8n-specular-glow: rgba(99, 102, 241, 0.15);\n\n  /* Surface Opacity Tokens */\n  --elhalc8n-surface-1-light: rgba(255, 255, 255, 0.7);\n  --elhalc8n-surface-1-dark: rgba(15, 23, 42, 0.65);\n\n  --elhalc8n-surface-2-light: rgba(255, 255, 255, 0.6);\n  --elhalc8n-surface-2-dark: rgba(15, 23, 42, 0.5);\n\n  --elhalc8n-surface-3-light: rgba(255, 255, 255, 0.85);\n  --elhalc8n-surface-3-dark: rgba(15, 23, 42, 0.85);\n}\n\n/* Reduced Transparency Fallback for Accessibility */\n@media (prefers-reduced-transparency: reduce) {\n  :root {\n    --elhalc8n-glass-blur-sm: 0px;\n    --elhalc8n-glass-blur-md: 0px;\n    --elhalc8n-glass-blur-lg: 0px;\n    --elhalc8n-glass-blur-xl: 0px;\n\n    --elhalc8n-surface-1-light: rgb(248, 250, 252);\n    --elhalc8n-surface-1-dark: rgb(15, 23, 42);\n\n    --elhalc8n-surface-2-light: rgb(255, 255, 255);\n    --elhalc8n-surface-2-dark: rgb(30, 41, 59);\n\n    --elhalc8n-surface-3-light: rgb(255, 255, 255);\n    --elhalc8n-surface-3-dark: rgb(15, 23, 42);\n  }\n}\n\n/* Ambient Canvas Mesh Gradients (Layer 0) */\n.glass-ambient-canvas {\n  position: relative;\n  min-height: 100vh;\n  background-color: rgb(248, 250, 252);\n  color: rgb(15, 23, 42);\n  overflow-x: hidden;\n}\n\n.dark .glass-ambient-canvas {\n  background-color: rgb(2, 6, 23);\n  color: rgb(248, 250, 252);\n}\n\n.glass-ambient-canvas::before,\n.glass-ambient-canvas::after {\n  content: "";\n  position: fixed;\n  pointer-events: none;\n  z-index: 0;\n  border-radius: 9999px;\n  filter: blur(80px);\n  opacity: 0.25;\n}\n\n/* Top-right ambient glow */\n.glass-ambient-canvas::before {\n  top: -10%;\n  right: -5%;\n  width: 500px;\n  height: 500px;\n  background: radial-gradient(circle, rgba(99, 102, 241, 0.4) 0%, rgba(56, 189, 248, 0.15) 70%, transparent 100%);\n}\n\n/* Bottom-left ambient glow */\n.glass-ambient-canvas::after {\n  bottom: -10%;\n  left: -5%;\n  width: 550px;\n  height: 550px;\n  background: radial-gradient(circle, rgba(168, 85, 247, 0.35) 0%, rgba(99, 102, 241, 0.1) 70%, transparent 100%);\n}\n\n.dark .glass-ambient-canvas::before {\n  opacity: 0.18;\n  background: radial-gradient(circle, rgba(99, 102, 241, 0.5) 0%, rgba(14, 165, 233, 0.2) 70%, transparent 100%);\n}\n\n.dark .glass-ambient-canvas::after {\n  opacity: 0.15;\n  background: radial-gradient(circle, rgba(147, 51, 234, 0.45) 0%, rgba(59, 130, 246, 0.15) 70%, transparent 100%);\n}\n\n/* Layer 1: Glass Shell (Sidebar, Topbar, Header) */\n.glass-shell {\n  background-color: var(--elhalc8n-surface-1-light);\n  backdrop-filter: blur(var(--elhalc8n-glass-blur-md));\n  -webkit-backdrop-filter: blur(var(--elhalc8n-glass-blur-md));\n  border-color: rgba(255, 255, 255, 0.7);\n  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05);\n}\n\n.dark .glass-shell {\n  background-color: var(--elhalc8n-surface-1-dark);\n  border-color: rgba(255, 255, 255, 0.1);\n  box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.4);\n}\n\n/* Layer 2: Glass Card (Dashboard widgets, metric cards, table containers) */\n.glass-card-surface {\n  background-color: var(--elhalc8n-surface-2-light);\n  backdrop-filter: blur(var(--elhalc8n-glass-blur-sm));\n  -webkit-backdrop-filter: blur(var(--elhalc8n-glass-blur-sm));\n  border: 1px solid rgba(226, 232, 240, 0.8);\n  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.04), 0 1px 2px -1px rgba(0, 0, 0, 0.03);\n}\n\n.dark .glass-card-surface {\n  background-color: var(--elhalc8n-surface-2-dark);\n  border: 1px solid rgba(255, 255, 255, 0.1);\n  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -2px rgba(0, 0, 0, 0.25);\n}\n\n/* Layer 3: Interactive Glass (Modals, Popovers, Drawers, Dropdowns) */\n.glass-interactive-surface {\n  background-color: var(--elhalc8n-surface-3-light);\n  backdrop-filter: blur(var(--elhalc8n-glass-blur-xl));\n  -webkit-backdrop-filter: blur(var(--elhalc8n-glass-blur-xl));\n  border: 1px solid rgba(255, 255, 255, 0.8);\n  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);\n}\n\n.dark .glass-interactive-surface {\n  background-color: var(--elhalc8n-surface-3-dark);\n  border: 1px solid rgba(255, 255, 255, 0.15);\n  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7);\n}\n\n/* Specular Shimmer Edge Highlight */\n.glass-specular-border {\n  position: relative;\n}\n\n.glass-specular-border::before {\n  content: "";\n  position: absolute;\n  inset: 0;\n  border-radius: inherit;\n  padding: 1px;\n  background: linear-gradient(135deg, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0.05) 50%, rgba(255, 255, 255, 0.15) 100%);\n  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);\n  -webkit-mask-composite: xor;\n  mask-composite: exclude;\n  pointer-events: none;\n}\n\n.dark .glass-specular-border::before {\n  background: linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.02) 50%, rgba(99, 102, 241, 0.25) 100%);\n}\n\n/* Smooth custom glass scrollbar */\n.glass-scrollbar::-webkit-scrollbar {\n  width: 6px;\n  height: 6px;\n}\n\n.glass-scrollbar::-webkit-scrollbar-track {\n  background: transparent;\n}\n\n.glass-scrollbar::-webkit-scrollbar-thumb {\n  background-color: rgba(148, 163, 184, 0.3);\n  border-radius: 9999px;\n}\n\n.glass-scrollbar::-webkit-scrollbar-thumb:hover {\n  background-color: rgba(148, 163, 184, 0.5);\n}\n\n.dark .glass-scrollbar::-webkit-scrollbar-thumb {\n  background-color: rgba(255, 255, 255, 0.15);\n}\n\n.dark .glass-scrollbar::-webkit-scrollbar-thumb:hover {\n  background-color: rgba(255, 255, 255, 0.25);\n}\n\n'
  }
};

// src/commands/init.ts
function runInit(options = {}) {
  const cwd = options.cwd || process.cwd();
  const detected = options.framework || detectFramework(cwd);
  const preset = getFrameworkPreset(cwd, detected);
  console.log(`
\u2728 Initializing @elhalc8n/ui (Modern Glassmorphism) for ${preset.framework.toUpperCase()}...`);
  const componentsJsonPath = path3.join(cwd, "components.json");
  const componentsJsonData = {
    $schema: "https://elhalc8n.github.io/ui/schema.json",
    style: preset.style,
    framework: preset.framework,
    tailwind: preset.tailwind,
    aliases: preset.aliases
  };
  fs3.writeFileSync(componentsJsonPath, JSON.stringify(componentsJsonData, null, 2), "utf-8");
  console.log(`  \u2714 Created components.json`);
  const utilsPath = preset.resolvedPaths.utils;
  fs3.mkdirSync(path3.dirname(utilsPath), { recursive: true });
  if (!fs3.existsSync(utilsPath)) {
    const cnContent = REGISTRY["cn"]?.content || `import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
`;
    fs3.writeFileSync(utilsPath, cnContent, "utf-8");
    console.log(`  \u2714 Created ${path3.relative(cwd, utilsPath)}`);
  } else {
    console.log(`  \u2714 Found existing utils at ${path3.relative(cwd, utilsPath)}`);
  }
  const themeCssPath = preset.resolvedPaths.themeCss;
  fs3.mkdirSync(path3.dirname(themeCssPath), { recursive: true });
  const themeContent = REGISTRY["glass-theme"]?.content || "";
  fs3.writeFileSync(themeCssPath, themeContent, "utf-8");
  console.log(`  \u2714 Created ${path3.relative(cwd, themeCssPath)}`);
  const mainCssPath = preset.resolvedPaths.css;
  if (fs3.existsSync(mainCssPath)) {
    let mainCss = fs3.readFileSync(mainCssPath, "utf-8");
    const relativeTheme = "./" + path3.relative(path3.dirname(mainCssPath), themeCssPath);
    const importStatement = `@import "${relativeTheme}";
`;
    if (!mainCss.includes(relativeTheme) && !mainCss.includes("glass-theme.css")) {
      mainCss = importStatement + mainCss;
      fs3.writeFileSync(mainCssPath, mainCss, "utf-8");
      console.log(`  \u2714 Linked glass-theme.css to ${path3.relative(cwd, mainCssPath)}`);
    } else {
      console.log(`  \u2714 glass-theme.css already imported in ${path3.relative(cwd, mainCssPath)}`);
    }
  } else {
    fs3.mkdirSync(path3.dirname(mainCssPath), { recursive: true });
    const initialCss = `@tailwind base;
@tailwind components;
@tailwind utilities;

@import "./glass-theme.css";
`;
    fs3.writeFileSync(mainCssPath, initialCss, "utf-8");
    console.log(`  \u2714 Created ${path3.relative(cwd, mainCssPath)}`);
  }
  fs3.mkdirSync(preset.resolvedPaths.ui, { recursive: true });
  installDependencies(["clsx", "tailwind-merge", "lucide-react"], cwd, options.skipInstall);
  console.log(`
\u{1F389} Project initialized successfully!`);
  console.log(`
Next steps:`);
  console.log(`  \u2022 Run \`npx @elhalc8n/ui add glass-button\` to add your first component.`);
  console.log(`  \u2022 Run \`npx @elhalc8n/ui list\` to see all available components.
`);
}

// src/commands/add.ts
import fs4 from "fs";
import path4 from "path";

// src/utils/transform.ts
function transformImports(source, config) {
  let result = source;
  result = result.replace(
    /from\s+['"](?:\.\.\/)+utils\/cn['"]/g,
    `from '${config.aliases.utils}'`
  );
  result = result.replace(
    /from\s+['"]\.\/utils\/cn['"]/g,
    `from '${config.aliases.utils}'`
  );
  result = result.replace(
    /from\s+['"](?:\.\.\/)+(?:primitives|navigation|data-display|layouts)\/([^'"]+)['"]/g,
    (_, compName) => `from '${config.aliases.ui}/${compName}'`
  );
  return result;
}

// src/commands/add.ts
var ALIASES = {
  button: "glass-button",
  card: "glass-card",
  input: "glass-input",
  select: "glass-select",
  badge: "glass-badge",
  modal: "glass-modal",
  drawer: "glass-drawer",
  tabs: "glass-tabs",
  dropdown: "glass-dropdown",
  sidebar: "app-sidebar",
  navbar: "top-navbar",
  topbar: "top-navbar",
  breadcrumb: "breadcrumb-trail",
  command: "command-palette",
  notification: "notification-popover",
  user: "user-profile-menu",
  metric: "stat-metric-card",
  chart: "chart-container",
  table: "data-table",
  toolbar: "data-table-toolbar",
  layout: "dashboard-layout",
  dashboard: "dashboard-layout",
  auth: "auth-layout"
};
function normalizeName(input) {
  const clean = input.toLowerCase().trim();
  return ALIASES[clean] || clean;
}
function runAdd(componentNames, options = {}) {
  const cwd = options.cwd || process.cwd();
  if (!componentNames.length) {
    console.error("\u274C Error: Please specify at least one component to add.");
    console.log("   Example: npx @elhalc8n/ui add glass-button glass-card");
    return;
  }
  let config = loadComponentsConfig(cwd);
  if (!config) {
    console.log("\u2139\uFE0F  No components.json found. Running auto-initialization first...");
    runInit({ cwd, skipInstall: options.skipInstall });
    config = loadComponentsConfig(cwd) || getFrameworkPreset(cwd);
  }
  const resolvedToInstall = /* @__PURE__ */ new Set();
  const extraNpmDeps = /* @__PURE__ */ new Set();
  function collectComponent(name) {
    const normalized = normalizeName(name);
    const item = REGISTRY[normalized];
    if (!item) {
      console.warn(`\u26A0\uFE0F Warning: Component "${name}" not found in @elhalc8n/ui registry.`);
      return;
    }
    if (resolvedToInstall.has(normalized)) return;
    resolvedToInstall.add(normalized);
    for (const dep of item.dependencies) {
      if (dep !== "react" && dep !== "react-dom") {
        extraNpmDeps.add(dep);
      }
    }
    for (const regDep of item.registryDependencies) {
      collectComponent(regDep);
    }
  }
  for (const name of componentNames) {
    collectComponent(name);
  }
  if (resolvedToInstall.size === 0) {
    console.error("\u274C No valid components found to install.");
    return;
  }
  console.log(`
\u{1F680} Installing ${resolvedToInstall.size} component(s) to ${path4.relative(cwd, config.resolvedPaths.ui)}:`);
  fs4.mkdirSync(config.resolvedPaths.ui, { recursive: true });
  for (const compKey of resolvedToInstall) {
    const item = REGISTRY[compKey];
    if (!item) continue;
    if (compKey === "cn" || compKey === "glass-theme") continue;
    const targetFile = path4.join(config.resolvedPaths.ui, item.file);
    if (fs4.existsSync(targetFile) && !options.overwrite) {
      console.log(`  \u2139\uFE0F  ${item.file} already exists (use --overwrite to replace)`);
      continue;
    }
    const transformed = transformImports(item.content, config);
    fs4.writeFileSync(targetFile, transformed, "utf-8");
    console.log(`  \u2714 Created ${path4.relative(cwd, targetFile)}`);
  }
  if (extraNpmDeps.size > 0) {
    installDependencies(Array.from(extraNpmDeps), cwd, options.skipInstall);
  }
  console.log(`
\u2705 Done! Component(s) ready to import in your ${config.framework} application.`);
  console.log(`   Example: import { ${getExportExample(Array.from(resolvedToInstall)[0])} } from "${config.aliases.ui}/${Array.from(resolvedToInstall)[0]}";
`);
}
function getExportExample(componentKey) {
  if (!componentKey) return "GlassButton";
  return componentKey.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join("");
}

// src/commands/list.ts
function runList() {
  console.log("\n\u{1F4E6} @elhalc8n/ui Available Glassmorphism Components:\n");
  const categories = {
    "Primitives (Layer 2 & 3)": [],
    "Navigation (Layer 1 & 3)": [],
    "Data Display (Layer 2)": [],
    "Layouts (Layer 0, 1, 2)": []
  };
  for (const [name, item] of Object.entries(REGISTRY)) {
    if (name === "cn" || name === "glass-theme") continue;
    if (item.category === "primitives") {
      categories["Primitives (Layer 2 & 3)"].push(name);
    } else if (item.category === "navigation") {
      categories["Navigation (Layer 1 & 3)"].push(name);
    } else if (item.category === "data-display") {
      categories["Data Display (Layer 2)"].push(name);
    } else if (item.category === "layouts") {
      categories["Layouts (Layer 0, 1, 2)"].push(name);
    }
  }
  for (const [cat, items] of Object.entries(categories)) {
    console.log(`  \x1B[1m\x1B[36m${cat}\x1B[0m`);
    for (const item of items) {
      console.log(`    \u2022 ${item}`);
    }
    console.log("");
  }
  console.log("To add any component to your project, run:");
  console.log("  npx @elhalc8n/ui add <component-name>\n");
}

// src/index.ts
function showHelp() {
  console.log(`
\x1B[1m\x1B[34m@elhalc8n/ui CLI\x1B[0m \u2014 Modern Glassmorphism Component Suite for Next.js, Laravel, and React

\x1B[1mUSAGE:\x1B[0m
  $ npx @elhalc8n/ui <command> [options]
  $ npx elhalc8n-ui <command> [options]

\x1B[1mCOMMANDS:\x1B[0m
  \x1B[32minit\x1B[0m                   Initialize @elhalc8n/ui in your project (creates components.json & theme)
  \x1B[32madd\x1B[0m <components...>    Add component(s) to your project with automatic imports & dependencies
  \x1B[32mlist\x1B[0m                   List all available glassmorphism components
  \x1B[32mhelp\x1B[0m                   Display this help message

\x1B[1mOPTIONS FOR INIT:\x1B[0m
  --framework, -f        Specify framework: next, laravel, or react-vite
  --yes, -y              Skip confirmation prompts

\x1B[1mOPTIONS FOR ADD:\x1B[0m
  --overwrite, -o        Overwrite existing files without prompting
  --yes, -y              Skip confirmation prompts

\x1B[1mEXAMPLES:\x1B[0m
  $ npx @elhalc8n/ui init
  $ npx @elhalc8n/ui init --framework laravel
  $ npx @elhalc8n/ui add glass-button glass-card
  $ npx @elhalc8n/ui add dashboard-layout
  $ npx @elhalc8n/ui list
`);
}
function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  if (!command || command === "help" || command === "--help" || command === "-h") {
    showHelp();
    process.exit(0);
  }
  if (command === "--version" || command === "-v") {
    console.log("@elhalc8n/ui CLI v0.1.0");
    process.exit(0);
  }
  if (command === "init") {
    let framework = void 0;
    const fwIdx = args.findIndex((a) => a === "--framework" || a === "-f");
    if (fwIdx !== -1 && args[fwIdx + 1]) {
      framework = args[fwIdx + 1];
    }
    const yes = args.includes("--yes") || args.includes("-y");
    const skipInstall = args.includes("--skip-install") || args.includes("--no-install");
    runInit({ framework, yes, skipInstall });
    return;
  }
  if (command === "add") {
    const rawNames = args.slice(1).filter((a) => !a.startsWith("-"));
    const overwrite = args.includes("--overwrite") || args.includes("-o");
    const yes = args.includes("--yes") || args.includes("-y");
    const skipInstall = args.includes("--skip-install") || args.includes("--no-install");
    runAdd(rawNames, { overwrite, yes, skipInstall });
    return;
  }
  if (command === "list") {
    runList();
    return;
  }
  console.error(`\u274C Unknown command: "${command}"`);
  showHelp();
  process.exit(1);
}
main();
export {
  main
};
