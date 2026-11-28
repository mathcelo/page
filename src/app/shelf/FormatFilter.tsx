import React from 'react';

import type { Format, Recommendation } from '@/app/shelf/recommendations';

const FORMAT_LEGEND: { format: Format; mark: string; plural: string }[] = [
  { format: 'book', mark: '|===|', plural: 'books' },
  { format: 'article', mark: '|~~|', plural: 'articles' },
  { format: 'talk', mark: '|[ ]|', plural: 'talks' },
];

const buttonClass = (pressed: boolean): string =>
  [
    'flex items-center gap-2 border px-2 py-1',
    pressed ? 'border-ink bg-ink text-surface' : 'border-rule hover:border-ink',
  ].join(' ');

interface FormatFilterProps {
  recommendations: Recommendation[];
  picked: Format | undefined;
  onPick: (format: Format | undefined) => void;
}

/**
 * The Format filter, which doubles as the legend: each Format's spine mark and count.
 *
 * Single-select; picking the pressed Format again, or "all", clears it.
 */
const FormatFilter = ({
  recommendations,
  picked,
  onPick,
}: FormatFilterProps): React.ReactElement => (
  <div className='flex flex-wrap items-center gap-x-1 gap-y-2 text-xs'>
    <button
      type='button'
      onClick={() => onPick(undefined)}
      aria-pressed={picked === undefined}
      className={buttonClass(picked === undefined)}
    >
      all {recommendations.length}
    </button>
    {FORMAT_LEGEND.map(({ format, mark, plural }) => {
      const pressed = picked === format;
      const matching = recommendations.filter((recommendation) => recommendation.format === format);
      return (
        <button
          key={format}
          type='button'
          onClick={() => onPick(pressed ? undefined : format)}
          aria-pressed={pressed}
          className={buttonClass(pressed)}
        >
          <span aria-hidden='true' className={pressed ? 'text-accent-wash' : 'text-teal'}>
            {mark}
          </span>
          {plural} {matching.length}
        </button>
      );
    })}
  </div>
);

export default FormatFilter;
