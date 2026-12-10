import Link from 'next/link';
import React from 'react';

import ShellPrompt from '@/app/components/ShellPrompt';
import { recommendationDateLine, type Recommendation } from '@/app/shelf/recommendation';
import { LINE_PX, ROW_HEIGHT_PX } from '@/app/shelf/spines';

const LINK_STYLE = 'text-teal hover:text-rust';

/** Blank lines, which may hold spaces, separate the Takeaway's paragraphs. */
const PARAGRAPH_BREAK = /\n[ \t]*\n\s*/;

interface OpenedRecommendationProps {
  recommendation: Recommendation;
  ref: React.Ref<HTMLDivElement>;
}

/**
 * The opened book: the Shelf splits open beside the spine and shows `cat shelf/<slug>.md`
 * output, revealed left to right. It is one bookcase row tall, so it sits on the row beside the
 * tilted spine.
 */
const OpenedRecommendation = ({
  recommendation,
  ref,
}: OpenedRecommendationProps): React.ReactElement => (
  <div
    ref={ref}
    className='flex min-w-0 animate-split-open items-end overflow-hidden'
    style={{ height: ROW_HEIGHT_PX }}
  >
    <div
      className={[
        'ml-3 w-[min(348px,80vw)] max-w-[calc(100%-0.75rem)] animate-page-in overflow-y-auto',
        'border border-ink bg-surface px-3 py-2 text-xs',
      ].join(' ')}
      style={{ maxHeight: ROW_HEIGHT_PX - LINE_PX }}
    >
      <p><ShellPrompt command={`cat shelf/${recommendation.slug}.md`} /></p>
      <h2 className='mt-2 text-sm font-medium leading-snug'>{recommendation.title}</h2>
      <p className='mt-1 text-meta'>
        {recommendation.authors.join(', ')} · {recommendation.format}
      </p>
      <p className='mt-0.5 text-meta'>{recommendationDateLine(recommendation)}</p>
      {recommendation.takeaway.split(PARAGRAPH_BREAK).map((paragraph, index) => (
        <p key={index} className='mt-2 font-sans text-sm leading-[1.6] text-copy'>{paragraph}</p>
      ))}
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
