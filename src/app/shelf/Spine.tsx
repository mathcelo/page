import React from 'react';

import { FORMAT_FACTS, type Format, type Recommendation } from '@/app/shelf/recommendation';
import {
  LINE_PX,
  ROW_HEIGHT_PX,
  spineLayout,
  spineLooks,
  type SpineLayout,
  type SpineLine,
} from '@/app/shelf/spines';

const SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
const DIMMED_OPACITY = 0.16;
/** An open book tilts towards its panel, so it never swings into the book on its left. */
const OPEN_TILT_DEGREES = 9;
const OPEN_LIFT_PX = 8;

interface SpineProps {
  recommendation: Recommendation;
  open: boolean;
  /** Set when a Format filter is on and this Recommendation is another Format. */
  dimmed: boolean;
  /** Resting lean in degrees; positive leans right. */
  leanDegrees: number;
  onToggle: () => void;
}

/** The frame takes the spine's colour; marks and blank space between the sides are ink. */
const SpineArt = ({ lines, frameColour }: {
  lines: SpineLine[];
  frameColour: string;
}): React.ReactElement => (
  <pre
    aria-hidden='true'
    className='m-0 font-mono text-[12px]'
    style={{ lineHeight: `${LINE_PX}px`, color: frameColour }}
  >
    {lines.map((line, index) => (
      <React.Fragment key={index}>
        {index > 0 && '\n'}
        {line.left}
        {line.innerIsFrame ? line.inner : <span className='text-ink'>{line.inner}</span>}
        {line.right}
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
      width: `${FORMAT_FACTS[format].innerWidth}ch`,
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

/** An open book lifts and tilts out to the right; a leaning one rests on its low corner. */
const tiltStyle = (open: boolean, leanDegrees: number): React.CSSProperties => {
  if (open) {
    return {
      transform: `translateY(-${OPEN_LIFT_PX}px) rotate(${OPEN_TILT_DEGREES}deg)`,
      transformOrigin: 'bottom right',
    };
  }
  if (leanDegrees === 0) return {};
  return {
    transform: `rotate(${leanDegrees}deg)`,
    transformOrigin: leanDegrees > 0 ? 'bottom right' : 'bottom left',
  };
};

/** Room beside a leaning or open book so its top clears what it leans towards. */
const leanRoom = (heightLines: number, leanDegrees: number): React.CSSProperties => {
  const leanRadians = (Math.abs(leanDegrees) * Math.PI) / 180;
  const roomPx = Math.round(heightLines * LINE_PX * Math.sin(leanRadians));
  if (leanDegrees > 0) return { marginRight: roomPx };
  if (leanDegrees < 0) return { marginLeft: roomPx };
  return {};
};

/**
 * A Recommendation drawn as an ASCII book spine; pressing it opens or closes the book.
 *
 * The outer box carries `data-glide`, which the Shelf uses to glide spines to new positions.
 */
const Spine = ({
  recommendation,
  open,
  dimmed,
  leanDegrees,
  onToggle,
}: SpineProps): React.ReactElement => {
  const { format, title, slug } = recommendation;
  const { heightLines, frameColour } = spineLooks(title);
  const layout = spineLayout(format, heightLines);
  const upright = !open && leanDegrees === 0;
  const tiltDegrees = open ? OPEN_TILT_DEGREES : leanDegrees;
  return (
    <div
      data-glide={slug}
      className='flex items-end'
      style={{ height: ROW_HEIGHT_PX, ...leanRoom(heightLines, tiltDegrees) }}
    >
      <button
        type='button'
        onClick={onToggle}
        aria-expanded={open}
        title={title}
        style={{
          opacity: dimmed ? DIMMED_OPACITY : 1,
          transition: `transform 450ms ${SPRING}, opacity 250ms ease-out`,
          ...tiltStyle(open, leanDegrees),
        }}
        className={[
          'relative block text-left',
          open ? 'z-10 bg-surface' : '',
          upright ? 'motion-safe:hover:-translate-y-1' : '',
        ].join(' ')}
      >
        <SpineArt lines={layout.lines} frameColour={frameColour} />
        <SidewaysTitle title={title} format={format} layout={layout} />
      </button>
    </div>
  );
};

export default Spine;
