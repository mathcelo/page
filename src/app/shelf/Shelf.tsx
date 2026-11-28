'use client';

import React, { useState } from 'react';

import type { Format, Recommendation } from '@/app/shelf/recommendations';
import FormatFilter from '@/app/shelf/FormatFilter';
import OpenedRecommendation from '@/app/shelf/OpenedRecommendation';
import Spine, { SHELF_ROW_HEIGHT_PX } from '@/app/shelf/Spine';
import ShellPrompt from '@/app/components/ShellPrompt';

interface ShelfProps {
  recommendations: Recommendation[];
  initialFormat?: Format | undefined;
  initialOpenSlug?: string | undefined;
  /** The page header, shown under the `ls -t shelf/` prompt. */
  children?: React.ReactNode;
}

const promptCommand = (format: Format | undefined): string =>
  format === undefined ? 'ls -t shelf/' : `ls -t shelf/ | grep ${format}`;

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
  const toggle = (slug: string): void => setOpenSlug(openSlug === slug ? undefined : slug);
  return (
    <>
      <p className='text-[0.9375rem]'><ShellPrompt command={promptCommand(pickedFormat)} /></p>
      {children}
      <FormatFilter
        recommendations={recommendations}
        picked={pickedFormat}
        onPick={setPickedFormat}
      />
      <div>
        {recommendations.map((recommendation) => {
          const open = recommendation.slug === openSlug;
          return (
            <React.Fragment key={recommendation.slug}>
              <Spine
                recommendation={recommendation}
                open={open}
                dimmed={pickedFormat !== undefined && recommendation.format !== pickedFormat}
                onToggle={() => toggle(recommendation.slug)}
              />
              {open && (
                <OpenedRecommendation
                  recommendation={recommendation}
                  heightPx={SHELF_ROW_HEIGHT_PX}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </>
  );
};

export default Shelf;
