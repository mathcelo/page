import React from 'react';

import { PALETTE } from '@/app/palette';
import { LINE_PX, ROW_HEIGHT_PX } from '@/app/shelf/spines';

/** Width of one 12px mono character. */
const CHARACTER_PX = 7.2;
const PLANK_PX = 14;
const ROW_GAP_PX = 22;
const ROW_PERIOD_PX = ROW_HEIGHT_PX + ROW_GAP_PX;

const svgTile = (widthPx: number, heightPx: number, body: string): string => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${widthPx}' height='${heightPx}'>`;
  return `url("data:image/svg+xml,${encodeURIComponent(`${svg}${body}</svg>`)}")`;
};

/**
 * The site's JetBrains Mono is a web font, which an SVG data URI cannot load, so the bookcase's
 * characters fall back to the system monospace faces.
 */
const character = (text: string, baselinePx: number): string =>
  `<text y='${baselinePx}' font-family='ui-monospace, Menlo, monospace' font-size='12' ` +
  `fill='${PALETTE.ink}'>${text}</text>`;

/** A full-width band of `=` on a light fill under each row, repeating every row. */
const PLANK_TILE = svgTile(
  CHARACTER_PX,
  ROW_PERIOD_PX,
  `<rect y='${ROW_HEIGHT_PX + 1}' width='${CHARACTER_PX}' height='${PLANK_PX}' ` +
    `fill='${PALETTE['rule-faint']}'/>${character('=', ROW_HEIGHT_PX + 12)}`,
);
const SIDE_TILE = svgTile(CHARACTER_PX, LINE_PX, character('|', 10));
const TOP_TILE = svgTile(CHARACTER_PX, LINE_PX, character('_', 9));

/** Room for a `|` side plus one character of air before the first spine. */
const SIDE_ROOM_PX = CHARACTER_PX * 2;

const CASE_STYLE: React.CSSProperties = {
  paddingTop: LINE_PX + 10,
  paddingLeft: SIDE_ROOM_PX,
  paddingRight: SIDE_ROOM_PX,
  backgroundImage: [TOP_TILE, SIDE_TILE, SIDE_TILE].join(', '),
  backgroundRepeat: 'repeat-x, repeat-y, repeat-y',
  backgroundPosition: 'left top, left top, right top',
};

/** The planks run under the spines and on into the sides. */
const ROWS_STYLE: React.CSSProperties = {
  rowGap: ROW_GAP_PX,
  paddingBottom: PLANK_PX + 1,
  marginLeft: -SIDE_ROOM_PX,
  marginRight: -SIDE_ROOM_PX,
  paddingLeft: SIDE_ROOM_PX,
  paddingRight: SIDE_ROOM_PX,
  backgroundImage: PLANK_TILE,
};

interface BookcaseProps {
  children: React.ReactNode;
  /** The element holding the spines, which wrap onto as many rows as they need. */
  ref: React.Ref<HTMLDivElement>;
}

/** An ASCII bookcase: an `_` top edge, `|` sides and a plank under each row. */
const Bookcase = ({ children, ref }: BookcaseProps): React.ReactElement => (
  <div className='mt-3' style={CASE_STYLE}>
    <div ref={ref} className='flex flex-wrap gap-x-[2px]' style={ROWS_STYLE}>
      {children}
    </div>
  </div>
);

export default Bookcase;
