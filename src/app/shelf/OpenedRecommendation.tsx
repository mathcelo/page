import Link from 'next/link';
import React from 'react';

import ShellPrompt from '@/app/components/ShellPrompt';
import type { Recommendation } from '@/app/shelf/recommendations';

/**
 * Stand-in for the shared date-line formatter from the recommendations module (#28), such as
 * "I read it in Nov 2026". Month and year in UTC.
 */
const finishedLine = (recommendation: Recommendation): string => {
  const verb = recommendation.format === 'talk' ? 'I watched it' : 'I read it';
  const month = new Date(recommendation.added).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return `${verb} in ${month}`;
};

const LINK_STYLE = 'text-teal hover:text-rust';

interface OpenedRecommendationProps {
  recommendation: Recommendation;
  /** Matches the bookcase row, so the panel sits on the shelf beside the tilted spine. */
  heightPx: number;
  ref: React.Ref<HTMLDivElement>;
}

/**
 * The opened book: the Shelf splits open beside the spine and shows `cat shelf/<slug>.md`
 * output, revealed left to right.
 */
const OpenedRecommendation = ({
  recommendation,
  heightPx,
  ref,
}: OpenedRecommendationProps): React.ReactElement => (
  <div
    ref={ref}
    className='flex animate-split-open items-end overflow-hidden'
    style={{ height: heightPx }}
  >
    <div
      className={[
        'ml-3 w-[min(348px,80vw)] animate-page-in overflow-y-auto',
        'border border-ink bg-surface px-3 py-2 text-xs',
      ].join(' ')}
      style={{ maxHeight: heightPx - 12 }}
    >
      <p><ShellPrompt command={`cat shelf/${recommendation.slug}.md`} /></p>
      <h2 className='mt-2 text-sm font-medium leading-snug'>{recommendation.title}</h2>
      <p className='mt-1 text-meta'>
        {recommendation.authors.join(', ')} · {recommendation.format}
      </p>
      <p className='mt-0.5 text-meta'>{finishedLine(recommendation)}</p>
      <p className='mt-2 font-sans text-sm leading-[1.6] text-copy'>{recommendation.takeaway}</p>
      <p className='mt-2 flex flex-wrap gap-x-4'>
        <a
          href={recommendation.link}
          target='_blank'
          rel='noopener noreferrer'
          className={LINK_STYLE}
        >
          open ↗
        </a>
        {recommendation.noteSlug !== undefined && (
          <Link href={`/notes/${recommendation.noteSlug}/`} className={LINK_STYLE}>
            my note →
          </Link>
        )}
        <span aria-hidden='true' className='animate-blink'>▋</span>
      </p>
    </div>
  </div>
);

export default OpenedRecommendation;
