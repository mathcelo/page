import React from 'react';

import { LINE_PX, SHELF_ROW_HEIGHT_PX } from '@/app/shelf/spines';

const INK = '#0F1E22';
const PLANK_FILL = '#E9F0F1';
/** Width of one 12px mono character. */
const CHARACTER_PX = 7.2;
const PLANK_PX = 14;
const SHELF_GAP_PX = 22;
const SHELF_PERIOD_PX = SHELF_ROW_HEIGHT_PX + SHELF_GAP_PX;

const svgTile = (widthPx: number, heightPx: number, body: string): string => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${widthPx}' height='${heightPx}'>`;
  return `url("data:image/svg+xml,${encodeURIComponent(`${svg}${body}</svg>`)}")`;
};

const character = (text: string, baselinePx: number): string =>
  `<text y='${baselinePx}' font-family='ui-monospace, Menlo, monospace' font-size='12' ` +
  `fill='${INK}'>${text}</text>`;

/** A full-width band of `=` on a light fill under each shelf, repeating every shelf. */
const PLANK_TILE = svgTile(
  CHARACTER_PX,
  SHELF_PERIOD_PX,
  `<rect y='${SHELF_ROW_HEIGHT_PX + 1}' width='${CHARACTER_PX}' height='${PLANK_PX}' ` +
    `fill='${PLANK_FILL}'/>${character('=', SHELF_ROW_HEIGHT_PX + 12)}`,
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
const SHELVES_STYLE: React.CSSProperties = {
  rowGap: SHELF_GAP_PX,
  paddingBottom: PLANK_PX + 1,
  marginLeft: -SIDE_ROOM_PX,
  marginRight: -SIDE_ROOM_PX,
  paddingLeft: SIDE_ROOM_PX,
  paddingRight: SIDE_ROOM_PX,
  backgroundImage: PLANK_TILE,
};

interface BookcaseProps {
  children: React.ReactNode;
  /** The element holding the spines, which wrap onto as many shelves as they need. */
  ref: React.Ref<HTMLDivElement>;
}

/** An ASCII bookcase: an `_` top edge, `|` sides and a plank under each shelf. */
const Bookcase = ({ children, ref }: BookcaseProps): React.ReactElement => (
  <div className='mt-3' style={CASE_STYLE}>
    <div ref={ref} className='flex flex-wrap gap-x-[2px]' style={SHELVES_STYLE}>
      {children}
    </div>
  </div>
);

export default Bookcase;
