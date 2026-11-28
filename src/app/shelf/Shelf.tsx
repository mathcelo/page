'use client';

import React, { useEffect, useRef, useState } from 'react';

import ShellPrompt from '@/app/components/ShellPrompt';
import Bookcase from '@/app/shelf/Bookcase';
import FormatFilter from '@/app/shelf/FormatFilter';
import { useSpineGlide } from '@/app/shelf/glide';
import OpenedRecommendation from '@/app/shelf/OpenedRecommendation';
import type { Format, Recommendation } from '@/app/shelf/recommendation';
import Spine from '@/app/shelf/Spine';
import { leanDegreesFor } from '@/app/shelf/spines';

interface ShelfProps {
  recommendations: Recommendation[];
  /** Test seam: the Format filter to start with. */
  initialFormat?: Format | undefined;
  /** Test seam: the slug of the Recommendation to start open. */
  initialOpenSlug?: string | undefined;
  /** The page header, shown under the `ls -t shelf/` prompt. */
  children?: React.ReactNode;
}

const promptCommand = (format: Format | undefined): string =>
  format === undefined ? 'ls -t shelf/' : `ls -t shelf/ | grep ${format}`;

const scrollIntoViewGently = (element: HTMLElement | null): void => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  element?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
};

/**
 * Every Recommendation as an ASCII book spine on an ASCII bookcase, in the order given.
 *
 * `initialFormat` and `initialOpenSlug` set the starting filter and open book. They are the test
 * seam: a static render cannot click, so tests pass them to render a filtered Shelf or an opened
 * book. The page passes neither.
 */
const Shelf = ({
  recommendations,
  initialFormat,
  initialOpenSlug,
  children,
}: ShelfProps): React.ReactElement => {
  const [pickedFormat, setPickedFormat] = useState(initialFormat);
  const [openSlug, setOpenSlug] = useState(initialOpenSlug);
  const { bookcaseRef, recordPositions } = useSpineGlide(openSlug, pickedFormat);
  const openedRef = useRef<HTMLDivElement>(null);
  const leans = leanDegreesFor(recommendations.map((recommendation) => recommendation.title));

  useEffect(() => scrollIntoViewGently(openedRef.current), [openSlug]);

  const toggle = (slug: string): void => {
    recordPositions();
    setOpenSlug(openSlug === slug ? undefined : slug);
  };
  const pickFormat = (format: Format | undefined): void => {
    recordPositions();
    setPickedFormat(format);
  };

  return (
    <>
      <p className='text-[0.9375rem]'><ShellPrompt command={promptCommand(pickedFormat)} /></p>
      {children}
      <div className='mt-6'>
        <FormatFilter recommendations={recommendations} picked={pickedFormat} onPick={pickFormat} />
      </div>
      <Bookcase ref={bookcaseRef}>
        {recommendations.map((recommendation, index) => (
          // One box per book that never wraps inside, so an open book's panel stays on its row.
          <div key={recommendation.slug} className='flex max-w-full items-end'>
            <Spine
              recommendation={recommendation}
              open={recommendation.slug === openSlug}
              dimmed={pickedFormat !== undefined && recommendation.format !== pickedFormat}
              leanDegrees={leans[index] ?? 0}
              onToggle={() => toggle(recommendation.slug)}
            />
            {recommendation.slug === openSlug && (
              <OpenedRecommendation
                ref={openedRef}
                recommendation={recommendation}
              />
            )}
          </div>
        ))}
      </Bookcase>
    </>
  );
};

export default Shelf;
