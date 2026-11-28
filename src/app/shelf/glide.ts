import { useLayoutEffect, useRef, type RefObject } from 'react';

import type { Format } from '@/app/shelf/recommendations';

const GLIDE_TRANSITION = 'transform 480ms cubic-bezier(0.2, 0.8, 0.2, 1)';

/** Where each spine sits on screen, keyed by Recommendation slug. */
type SpinePositions = Map<string, DOMRect>;

const glidingSpines = (shelf: HTMLElement | null): HTMLElement[] =>
  shelf === null ? [] : Array.from(shelf.querySelectorAll<HTMLElement>('[data-glide]'));

const recordSpinePositions = (shelf: HTMLElement | null): SpinePositions => {
  const positions: SpinePositions = new Map();
  for (const spine of glidingSpines(shelf)) {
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

const glideSpines = (shelf: HTMLElement | null, before: SpinePositions): void => {
  for (const spine of glidingSpines(shelf)) {
    const position = before.get(spine.dataset.glide ?? '');
    if (position !== undefined) glideFrom(spine, position);
  }
};

interface SpineGlide {
  /** Attach to the element holding the spines. */
  shelfRef: RefObject<HTMLDivElement | null>;
  /** Call just before a change that moves spines: opening, closing or filtering. */
  recordPositions: () => void;
}

/**
 * Glides every spine from where it was to where it sits after the open book or the filter
 * changes, across shelves too.
 *
 * The global reduced-motion rule turns the transition off, so spines jump straight to their new
 * place.
 */
export const useSpineGlide = (
  openSlug: string | undefined,
  pickedFormat: Format | undefined
): SpineGlide => {
  const shelfRef = useRef<HTMLDivElement>(null);
  const positionsBefore = useRef<SpinePositions>(new Map());

  useLayoutEffect(() => {
    glideSpines(shelfRef.current, positionsBefore.current);
    positionsBefore.current = new Map();
  }, [openSlug, pickedFormat]);

  const recordPositions = (): void => {
    positionsBefore.current = recordSpinePositions(shelfRef.current);
  };
  return { shelfRef, recordPositions };
};
