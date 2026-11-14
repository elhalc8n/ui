import { FrameworkConfig } from './framework';

export function transformImports(source: string, config: FrameworkConfig): string {
  let result = source;

  // 1. Replace utils/cn import
  // e.g. import { cn } from '../utils/cn'; or '../../utils/cn'
  result = result.replace(
    /from\s+['"](?:\.\.\/)+utils\/cn['"]/g,
    `from '${config.aliases.utils}'`
  );
  result = result.replace(
    /from\s+['"]\.\/utils\/cn['"]/g,
    `from '${config.aliases.utils}'`
  );

  // 2. Replace component cross-imports (primitives, navigation, data-display, layouts)
  // e.g. import { GlassCard } from '../primitives/glass-card';
  result = result.replace(
    /from\s+['"](?:\.\.\/)+(?:primitives|navigation|data-display|layouts)\/([^'"]+)['"]/g,
    (_, compName) => `from '${config.aliases.ui}/${compName}'`
  );

  return result;
}

