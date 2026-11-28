import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // tsconfig sets jsx to 'preserve' for Next.js; tests need JSX compiled.
  oxc: { jsx: { runtime: 'automatic' } },
  resolve: {
    alias: { '@': path.join(import.meta.dirname, 'src') },
  },
});
