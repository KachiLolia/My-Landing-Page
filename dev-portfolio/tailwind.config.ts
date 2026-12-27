import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx}'],
  // Built from data in Pixel.tsx, so Tailwind cannot see these names itself.
  safelist: ['bit-float', 'bit-spin', 'bit-drift', 'bit-twinkle'],
  theme: {
    extend: {
      // Values live in globals.css, once per theme.
      colors: {
        bg: 'var(--bg)',
        panel: 'var(--panel)',
        text: 'var(--text)',
        p: 'var(--p)',
        c: 'var(--c)',
        y: 'var(--y)',
        ink: 'var(--ink)',
      },
      fontFamily: {
        px: ['var(--font-px)', 'monospace'],
        mono: ['var(--font-mono)', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
    },
  },
} satisfies Config;
