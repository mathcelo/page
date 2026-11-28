import type { Format } from '@/app/shelf/recommendations';

/** Spines are drawn in the mono face on a 12px line. */
export const LINE_PX = 12;

/** Height of one shelf in the bookcase: room for the tallest spine plus its tilt. */
export const SHELF_ROW_HEIGHT_PX = 22 * LINE_PX;

/** Characters between a spine's `|` sides. */
export const INNER_WIDTH: Record<Format, number> = { book: 3, article: 2, talk: 3 };

/** Teal, rust, cyan and charcoal from the site palette. */
const FRAME_COLOURS = ['#056676', '#A94E2E', '#00879A', '#2C3B3E'];

/** One line of spine art: frame characters around an inner run of marks or blank space. */
export interface SpineLine {
  left: string;
  inner: string;
  right: string;
  /** True on the top and bottom edges, where the inner run is part of the frame. */
  innerIsFrame: boolean;
}

/** Where everything sits on a spine, counted in lines from the top. */
export interface SpineLayout {
  lines: SpineLine[];
  titleTopLine: number;
  titleLines: number;
}

/** How a spine looks, derived from its title so the Shelf is the same on every build. */
export interface SpineLooks {
  heightLines: number;
  frameColour: string;
}

const framed = (inner: string): SpineLine => ({
  left: '|',
  inner,
  right: '|',
  innerIsFrame: false,
});

const edge = (corner: string, width: number): SpineLine => ({
  left: corner,
  inner: '-'.repeat(width),
  right: corner,
  innerIsFrame: true,
});

const headerMarks = (format: Format, width: number): SpineLine[] => {
  if (format === 'talk') return [framed(`[${' '.repeat(width - 2)}]`), framed('-'.repeat(width))];
  if (format === 'article') return [framed('~'.repeat(width))];
  return [framed('='.repeat(width))];
};

const footerMarks = (format: Format, width: number): SpineLine[] =>
  format === 'book' ? [framed('='.repeat(width))] : [];

/** Lays out a spine of `heightLines`; one blank line separates the title from the marks. */
export const spineLayout = (format: Format, heightLines: number): SpineLayout => {
  const width = INNER_WIDTH[format];
  const header = headerMarks(format, width);
  const footer = footerMarks(format, width);
  const blankCount = heightLines - 2 - header.length - footer.length;
  const blank = Array.from({ length: blankCount }, () => framed(' '.repeat(width)));
  return {
    lines: [edge('.', width), ...header, ...blank, ...footer, edge("'", width)],
    titleTopLine: 1 + header.length + 1,
    titleLines: blankCount - 2,
  };
};

const titleHash = (title: string): number => {
  let value = 0;
  for (const character of title) {
    value = (value * 31 + character.charCodeAt(0)) >>> 0;
  }
  return value;
};

/** Picks a 0-based option out of `count` from its own slice of the hash, so looks vary apart. */
const dial = (hash: number, slice: number, count: number): number =>
  Math.floor(hash / 4 ** slice) % count;

/** A spine 14 to 20 lines tall with one of the site colours for its frame. */
export const spineLooks = (title: string): SpineLooks => {
  const hash = titleHash(title);
  return {
    heightLines: 14 + dial(hash, 0, 4) * 2,
    frameColour: FRAME_COLOURS[dial(hash, 1, FRAME_COLOURS.length)] ?? '#056676',
  };
};

/** About one book in six leans 6 to 12 degrees, either way. */
const restingLean = (hash: number): number => {
  if (dial(hash, 2, 6) !== 0) return 0;
  const direction = dial(hash, 4, 2) === 0 ? 1 : -1;
  return direction * (6 + dial(hash, 5, 4) * 2);
};

/** Lean in degrees for each title in Shelf order, never two leaning books in a row. */
export const leanDegreesFor = (titles: string[]): number[] => {
  const leans: number[] = [];
  let previousLean = 0;
  for (const title of titles) {
    const lean = previousLean === 0 ? restingLean(titleHash(title)) : 0;
    leans.push(lean);
    previousLean = lean;
  }
  return leans;
};
