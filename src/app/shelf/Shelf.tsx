'use client';

import React, { useState } from 'react';

import type { Format, Recommendation } from '@/app/shelf/recommendations';
import Spine from '@/app/shelf/Spine';

interface ShelfProps {
  recommendations: Recommendation[];
  initialFormat?: Format | undefined;
  initialOpenSlug?: string | undefined;
}

/**
 * Every Recommendation as an ASCII book spine on an ASCII bookcase, in the order given.
 *
 * `initialFormat` and `initialOpenSlug` set the starting filter and open book; the page passes
 * neither.
 */
const Shelf = ({ recommendations, initialOpenSlug }: ShelfProps): React.ReactElement => {
  const [openSlug, setOpenSlug] = useState(initialOpenSlug);
  const toggle = (slug: string): void => setOpenSlug(openSlug === slug ? undefined : slug);
  return (
    <div>
      {recommendations.map((recommendation) => (
        <Spine
          key={recommendation.slug}
          recommendation={recommendation}
          open={recommendation.slug === openSlug}
          onToggle={() => toggle(recommendation.slug)}
        />
      ))}
    </div>
  );
};

export default Shelf;
