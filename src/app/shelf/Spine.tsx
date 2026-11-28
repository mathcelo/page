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

const spineLines = (format: Format, heightLines: number): SpineLine[] => {
  const width = INNER_WIDTH[format];
  const header = headerMarks(format, width);
  const footer = footerMarks(format, width);
  const blankCount = heightLines - 2 - header.length - footer.length;
  const blank = Array.from({ length: blankCount }, () => framed(' '.repeat(width)));
  return [edge('.', width), ...header, ...blank, ...footer, edge("'", width)];
};

interface SpineProps {
  recommendation: Recommendation;
}

/** A Recommendation drawn as an ASCII book spine. */
const Spine = ({ recommendation }: SpineProps): React.ReactElement => (
  <pre aria-hidden='true' className='m-0 font-mono text-[12px] leading-[12px]'>
    {spineLines(recommendation.format, 16).map((line, index) => (
      <React.Fragment key={index}>
        {index > 0 && '\n'}
        <span>{line.left}</span>
        <span>{line.inner}</span>
        <span>{line.right}</span>
      </React.Fragment>
    ))}
  </pre>
);

export default Spine;
