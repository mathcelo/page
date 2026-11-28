'use client';

import React, { useEffect, useRef, useState } from 'react';

import ShellPrompt from '@/app/components/ShellPrompt';
import Bookcase from '@/app/shelf/Bookcase';
import FormatFilter from '@/app/shelf/FormatFilter';
import { useSpineGlide } from '@/app/shelf/glide';
import OpenedRecommendation from '@/app/shelf/OpenedRecommendation';
import type { Format, Recommendation } from '@/app/shelf/recommendations';
import Spine from '@/app/shelf/Spine';
import { leanDegreesFor, SHELF_ROW_HEIGHT_PX } from '@/app/shelf/spines';

interface ShelfProps {
  recommendations: Recommendation[];
  initialFormat?: Format | undefined;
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
 * `initialFormat` and `initialOpenSlug` set the starting filter and open book; the page passes
 * neither.
 */
const Shelf = ({
  recommendations,
  initialFormat,
  initialOpenSlug,
  children,
}: ShelfProps): React.ReactElement => {
  const [pickedFormat, setPickedFormat] = useState(initialFormat);
  const [openSlug, setOpenSlug] = useState(initialOpenSlug);
  const { shelfRef, recordPositions } = useSpineGlide(openSlug, pickedFormat);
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
      <Bookcase ref={shelfRef}>
        {recommendations.map((recommendation, index) => (
          <React.Fragment key={recommendation.slug}>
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
                heightPx={SHELF_ROW_HEIGHT_PX}
              />
            )}
          </React.Fragment>
        ))}
      </Bookcase>
    </>
  );
};

export default Shelf;
