import { useLayoutEffect, useRef, type RefObject } from 'react';

import type { Format } from '@/app/shelf/recommendation';

const GLIDE_TRANSITION = 'transform 480ms cubic-bezier(0.2, 0.8, 0.2, 1)';

/** Where each spine sits on screen, keyed by Recommendation slug. */
type SpinePositions = Map<string, DOMRect>;

const glidingSpines = (bookcase: HTMLElement | null): HTMLElement[] =>
  bookcase === null ? [] : Array.from(bookcase.querySelectorAll<HTMLElement>('[data-glide]'));

const recordSpinePositions = (bookcase: HTMLElement | null): SpinePositions => {
  const positions: SpinePositions = new Map();
  for (const spine of glidingSpines(bookcase)) {
    positions.set(spine.dataset.glide ?? '', spine.getBoundingClientRect());
  }
  return positions;
};

const glideFrom = (spine: HTMLElement, before: DOMRect): void => {
  const after = spine.getBoundingClientRect();
  const offsetX = before.left - after.left;
  const offsetY = before.top - after.top;
  if (offsetX === 0 && offsetY === 0) return;
  spine.style.transition = 'none';
  spine.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
  // Reading layout here commits the offset before the transition back to zero starts.
  spine.getBoundingClientRect();
  requestAnimationFrame(() => {
    spine.style.transition = GLIDE_TRANSITION;
    spine.style.transform = '';
  });
};

const glideSpines = (bookcase: HTMLElement | null, before: SpinePositions): void => {
  for (const spine of glidingSpines(bookcase)) {
    const position = before.get(spine.dataset.glide ?? '');
    if (position !== undefined) glideFrom(spine, position);
  }
};

interface SpineGlide {
  /** Attach to the element holding the spines. */
  bookcaseRef: RefObject<HTMLDivElement | null>;
  /** Call just before a change that moves spines: opening, closing or filtering. */
  recordPositions: () => void;
}

/**
 * Glides every spine from where it was to where it sits after the open book or the filter
 * changes, across rows too.
 *
 * The global reduced-motion rule turns the transition off, so spines jump straight to their new
 * place.
 *
 * Args:
 *   openSlug: Slug of the open Recommendation, if any; a change glides the spines.
 *   pickedFormat: The Format filter, if any; a change glides the spines.
 *
 * Returns:
 *   The ref for the bookcase element and the function to call before each change.
 */
export const useSpineGlide = (
  openSlug: string | undefined,
  pickedFormat: Format | undefined
): SpineGlide => {
  const bookcaseRef = useRef<HTMLDivElement>(null);
  const positionsBefore = useRef<SpinePositions>(new Map());

  useLayoutEffect(() => {
    glideSpines(bookcaseRef.current, positionsBefore.current);
    positionsBefore.current = new Map();
  }, [openSlug, pickedFormat]);

  const recordPositions = (): void => {
    positionsBefore.current = recordSpinePositions(bookcaseRef.current);
  };
  return { bookcaseRef, recordPositions };
};
