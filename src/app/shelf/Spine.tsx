import React from 'react';

import type { Format, Recommendation } from '@/app/shelf/recommendations';

const INNER_WIDTH: Record<Format, number> = { book: 3, article: 2, talk: 3 };

/** One line of spine art: `|`-style frame characters around an inner run of marks. */
interface SpineLine {
  left: string;
  inner: string;
  right: string;
}

const framed = (inner: string): SpineLine => ({ left: '|', inner, right: '|' });

const edge = (corner: string, width: number): SpineLine => ({
  left: corner,
  inner: '-'.repeat(width),
  right: corner,
});

const headerMarks = (format: Format, width: number): SpineLine[] => {
  if (format === 'talk') return [framed(`[${' '.repeat(width - 2)}]`), framed('-'.repeat(width))];
  if (format === 'article') return [framed('~'.repeat(width))];
  return [framed('='.repeat(width))];
};

const footerMarks = (format: Format, width: number): SpineLine[] =>
  format === 'book' ? [framed('='.repeat(width))] : [];

/** Where everything sits on a spine, counted in lines from the top. */
interface SpineLayout {
  lines: SpineLine[];
  titleTopLine: number;
  titleLines: number;
}

/** One blank line separates the title from the marks above and below it. */
const spineLayout = (format: Format, heightLines: number): SpineLayout => {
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

const LINE_PX = 12;

/** Height of one shelf in the bookcase: room for the tallest spine plus its tilt. */
export const SHELF_ROW_HEIGHT_PX = 22 * LINE_PX;
const HEIGHT_LINES = 16;

interface SpineProps {
  recommendation: Recommendation;
  open: boolean;
  /** Set when a Format filter is on and this Recommendation is another Format. */
  dimmed: boolean;
  onToggle: () => void;
}

const SpineArt = ({ lines }: { lines: SpineLine[] }): React.ReactElement => (
  <pre
    aria-hidden='true'
    className='m-0 font-mono text-[12px]'
    style={{ lineHeight: `${LINE_PX}px` }}
  >
    {lines.map((line, index) => (
      <React.Fragment key={index}>
        {index > 0 && '\n'}
        <span>{line.left}</span>
        <span>{line.inner}</span>
        <span>{line.right}</span>
      </React.Fragment>
    ))}
  </pre>
);

/** The title, running sideways up the spine like a real book, cut off with an ellipsis. */
const SidewaysTitle = ({ title, format, layout }: {
  title: string;
  format: Format;
  layout: SpineLayout;
}): React.ReactElement => (
  <span
    className={[
      'absolute flex items-center justify-center overflow-hidden',
      'font-mono text-[11px] leading-none text-ink',
    ].join(' ')}
    style={{
      top: layout.titleTopLine * LINE_PX,
      height: layout.titleLines * LINE_PX,
      left: '1ch',
      width: `${INNER_WIDTH[format]}ch`,
    }}
  >
    <span
      className={[
        'rotate-180 overflow-hidden text-ellipsis whitespace-nowrap',
        '[writing-mode:vertical-rl]',
      ].join(' ')}
      style={{ maxHeight: layout.titleLines * LINE_PX }}
    >
      {title}
    </span>
  </span>
);

/** A Recommendation drawn as an ASCII book spine; pressing it opens or closes the book. */
const Spine = ({ recommendation, open, dimmed, onToggle }: SpineProps): React.ReactElement => {
  const { format, title } = recommendation;
  const layout = spineLayout(format, HEIGHT_LINES);
  return (
    <button
      type='button'
      onClick={onToggle}
      aria-expanded={open}
      title={title}
      style={{ opacity: dimmed ? 0.16 : 1 }}
      className='relative block text-left'
    >
      <SpineArt lines={layout.lines} />
      <SidewaysTitle title={title} format={format} layout={layout} />
    </button>
  );
};

export default Spine;
