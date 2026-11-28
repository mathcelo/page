import typography from '@tailwindcss/typography';
import type { Config } from 'tailwindcss';
import defaultTheme from 'tailwindcss/defaultTheme';

import { PALETTE } from './src/app/palette';

const config: Config = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/content/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      keyframes: {
        blink: {
          '50%': { opacity: '0' },
        },
        'split-open': {
          from: { clipPath: 'inset(0 100% 0 0)' },
          to: { clipPath: 'inset(0 0 0 0)' },
        },
        'page-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
      animation: {
        blink: 'blink 1.1s steps(1, end) infinite',
        // The Shelf opening beside a book, with a slight spring.
        'split-open': 'split-open 420ms cubic-bezier(0.34, 1.56, 0.64, 1) both',
        'page-in': 'page-in 240ms 200ms ease-out both',
      },
      boxShadow: {
        window: `8px 8px 0 ${PALETTE.rule}`,
        // Layered soft shadows read as natural depth; a single shadow looks flat.
        photo:
          '0 1px 2px rgb(0 0 0 / 0.12), 0 4px 8px rgb(0 0 0 / 0.12), ' +
          '0 12px 24px rgb(0 0 0 / 0.16), 0 24px 48px rgb(0 0 0 / 0.2)',
      },
      // Breakpoints mirroring the design's two max-width rules (860px, 560px).
      screens: {
        compact: '561px',
        wide: '861px',
      },

      colors: PALETTE,

      fontFamily: {
        sans: ['var(--font-space-grotesk)', ...defaultTheme.fontFamily.sans],
        mono: ['var(--font-jetbrains-mono)', ...defaultTheme.fontFamily.mono],
      },

      maxWidth: {
        shell: '1080px',
      },

      typography: ({ theme }: { theme: (path: string) => string }) => ({
        DEFAULT: {
          css: {
            '--tw-prose-body': theme('colors.copy'),
            '--tw-prose-headings': theme('colors.ink'),
            '--tw-prose-lead': theme('colors.copy'),
            '--tw-prose-links': theme('colors.teal'),
            '--tw-prose-bold': theme('colors.ink'),
            '--tw-prose-counters': theme('colors.meta'),
            '--tw-prose-bullets': theme('colors.rule-heavy'),
            '--tw-prose-hr': theme('colors.rule'),
            '--tw-prose-quotes': theme('colors.ink-muted'),
            '--tw-prose-quote-borders': theme('colors.accent'),
            '--tw-prose-captions': theme('colors.meta'),
            '--tw-prose-code': theme('colors.ink'),
            '--tw-prose-pre-code': theme('colors.ink'),
            '--tw-prose-pre-bg': theme('colors.surface'),
            '--tw-prose-th-borders': theme('colors.rule'),
            '--tw-prose-td-borders': theme('colors.rule'),
            maxWidth: 'none',
            a: {
              textDecoration: 'none',
              fontWeight: '500',
              '&:hover': { color: theme('colors.rust') },
            },
            'h1, h2, h3, h4': {
              letterSpacing: '-0.02em',
              fontWeight: '700',
            },
            code: {
              fontWeight: '400',
              backgroundColor: theme('colors.surface'),
              border: `1px solid ${theme('colors.rule')}`,
              padding: '0.15em 0.4em',
              borderRadius: '0',
            },
            'code::before': { content: '""' },
            'code::after': { content: '""' },
            pre: {
              border: `1px solid ${theme('colors.rule')}`,
              borderRadius: '0',
            },
            'pre code': {
              border: '0',
              padding: '0',
              backgroundColor: 'transparent',
            },
            blockquote: {
              fontStyle: 'normal',
              borderLeftWidth: '2px',
            },
          },
        },
      }),
    },
  },
  plugins: [typography],
};

export default config;
