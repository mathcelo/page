import type { Metadata } from 'next';
import React from 'react';
import Shelf from '@/app/shelf/Shelf';
import { readRecommendations } from '@/app/shelf/recommendations';

const SHELF_INTRO = 'Books, articles, talks and repositories I think are worth your time.';

export const metadata: Metadata = {
  title: 'Shelf',
  description: SHELF_INTRO,
};

const ShelfPage = (): React.ReactElement => {
  const recommendations = readRecommendations();

  return (
    <div className='px-5 py-10 compact:px-10 compact:py-14'>
      <Shelf recommendations={recommendations}>
        <h1 className={[
          'mt-5 text-[clamp(2.5rem,9vw,4.5rem)] font-medium leading-none',
          'tracking-[-0.06em]',
        ].join(' ')}>
          Shelf
        </h1>
        <p className='mt-4 max-w-[48ch] font-sans text-lg leading-[1.7] text-copy'>
          {SHELF_INTRO}
        </p>
        <p className='mt-2 text-xs text-meta'>
          {recommendations.length} on the shelf · newest first
        </p>
      </Shelf>
    </div>
  );
};

export default ShelfPage;
