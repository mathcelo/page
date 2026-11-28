/**
 * The site's colours. tailwind.config.ts turns them into colour tokens; code that needs a raw
 * hex value, such as an inline style or an SVG data URI, imports them from here.
 */
export const PALETTE = {
  // === Surfaces ===
  canvas: '#F1F5F6',
  surface: '#FFFFFF',

  // === Text ===
  ink: '#0F1E22',
  'ink-muted': '#2C3B3E',
  copy: '#48595D',
  // Darkened from the design's #6A7C80 to clear WCAG AA at the 11-12px
  // sizes this is used at (4.87:1 on canvas, 5.35:1 on surface).
  meta: '#5C6E72',

  // === Rules and borders ===
  rule: '#D8E2E4',
  'rule-faint': '#E9F0F1',
  'rule-heavy': '#C5D4D7',
  'rule-marker': '#9FB3B7',

  // === Accent (cyan) ===
  // accent-hover is a background only; as text it does not meet AA.
  accent: '#00B7CD',
  'accent-hover': '#00A0B4',
  'accent-ink': '#04262C',
  'accent-wash': '#B8ECF3',

  // === Links and highlights ===
  teal: '#056676',
  // Darkened from the design's #C4603C to clear AA at 11.5px.
  rust: '#A94E2E',
} as const;
