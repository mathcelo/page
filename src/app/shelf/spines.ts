import { PALETTE } from '@/app/palette';
import { FORMAT_FACTS, type Format } from '@/app/shelf/recommendation';

/** Spines are drawn in the mono face on a 12px line. */
export const LINE_PX = 12;

/** Height of one bookcase row: room for the tallest spine plus its tilt. */
export const ROW_HEIGHT_PX = 22 * LINE_PX;

const SHORTEST_SPINE_LINES = 14;

/**
 * The site's teal, rust and charcoal, plus a deep cyan only spine frames use: the site's own
 * accent cyan is too light to read as a thin frame on white.
 */
const FRAME_COLOURS = [PALETTE.teal, PALETTE.rust, '#00879A', PALETTE['ink-muted']];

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

/**
 * Lays out a spine's ASCII art, with one blank line between the title and the marks.
 *
 * Args:
 *   format: The Format, which sets the spine's width and marks.
 *   heightLines: How many lines tall the spine is, edges included.
 *
 * Returns:
 *   Every line of the art, top to bottom, and the run of lines the sideways title fills.
 */
export const spineLayout = (format: Format, heightLines: number): SpineLayout => {
  const { innerWidth: width, headerMarks, footerMarks } = FORMAT_FACTS[format];
  const header = headerMarks.map(framed);
  const footer = footerMarks.map(framed);
  const blankCount = heightLines - 2 - header.length - footer.length;
  const blank = Array.from({ length: blankCount }, () => framed(' '.repeat(width)));
  return {
    lines: [edge('.', width), ...header, ...blank, ...footer, edge("'", width)],
    titleTopLine: 1 + header.length + 1,
    titleLines: blankCount - 2,
  };
};

/**
 * The mark that tells a Format's spines apart, as the legend shows it.
 *
 * Args:
 *   format: The Format to show.
 *
 * Returns:
 *   The first line under the spine's top edge, sides included, such as `|===|` for a book.
 */
export const legendMark = (format: Format): string => {
  const [, firstMark] = spineLayout(format, SHORTEST_SPINE_LINES).lines;
  return firstMark === undefined ? '' : `${firstMark.left}${firstMark.inner}${firstMark.right}`;
};

const titleHash = (title: string): number => {
  let value = 0;
  for (const character of title) {
    value = (value * 31 + character.charCodeAt(0)) >>> 0;
  }
  return value;
};

/** Picks a 0-based option out of `count` from its own slice of the hash, so looks vary apart. */
const pickFromHash = (hash: number, slice: number, count: number): number =>
  Math.floor(hash / 4 ** slice) % count;

/**
 * Derives how a spine looks from its title, so the Shelf is the same on every build.
 *
 * Args:
 *   title: The Recommendation's title.
 *
 * Returns:
 *   A height of 14 to 20 lines and one of the frame colours.
 */
export const spineLooks = (title: string): SpineLooks => {
  const hash = titleHash(title);
  return {
    heightLines: SHORTEST_SPINE_LINES + pickFromHash(hash, 0, 4) * 2,
    frameColour: FRAME_COLOURS[pickFromHash(hash, 1, FRAME_COLOURS.length)] ?? PALETTE.teal,
  };
};

/** About one book in six leans 6 to 12 degrees, either way. */
const restingLean = (hash: number): number => {
  if (pickFromHash(hash, 2, 6) !== 0) return 0;
  const direction = pickFromHash(hash, 4, 2) === 0 ? 1 : -1;
  return direction * (6 + pickFromHash(hash, 5, 4) * 2);
};

/**
 * Derives how far each book leans from its title, never two leaning books in a row.
 *
 * Args:
 *   titles: Every Recommendation's title, in Shelf order.
 *
 * Returns:
 *   One lean in degrees per title, in the same order: 0 for upright, 6 to 12 either way for
 *   about one book in six, positive leaning right.
 */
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
