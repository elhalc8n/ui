import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  outDir: 'bin',
  clean: false,
  banner: {
    js: '#!/usr/bin/env node',
  },
  outExtension() {
    return {
      js: '.js',
    };
  },
  minify: false,
  sourcemap: false,
});
