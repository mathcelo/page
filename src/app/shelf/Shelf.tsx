'use client';

import React from 'react';

import type { Format, Recommendation } from '@/app/shelf/recommendations';
import Spine from '@/app/shelf/Spine';

interface ShelfProps {
  recommendations: Recommendation[];
  initialFormat?: Format | undefined;
  initialOpenSlug?: string | undefined;
}

/** Every Recommendation as an ASCII book spine on an ASCII bookcase. */
const Shelf = ({ recommendations }: ShelfProps): React.ReactElement => (
  <div>
    {recommendations.map((recommendation) => (
      <Spine key={recommendation.slug} recommendation={recommendation} />
    ))}
  </div>
);

export default Shelf;
