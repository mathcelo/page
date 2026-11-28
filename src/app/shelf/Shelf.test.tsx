import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { Format, Recommendation } from '@/app/shelf/recommendations';
import Shelf from './Shelf';

const BOOK: Recommendation = {
  slug: 'the-pragmatic-programmer',
  title: 'The Pragmatic Programmer',
  authors: ['David Thomas', 'Andrew Hunt'],
  format: 'book',
  link: 'https://pragprog.com/titles/tpp20/',
  added: '2026-11-20',
  takeaway: 'Care about your craft.',
};

const ARTICLE: Recommendation = {
  slug: 'how-to-be-more-ambitious',
  title: 'How to Be More Ambitious',
  authors: ['Felix Rieseberg'],
  format: 'article',
  link: 'https://felixrieseberg.com/how-to-be-more-ambitious/',
  added: '2026-10-01',
  takeaway: 'Ask the model for more.',
  noteSlug: 'ambition',
};

const TALK: Recommendation = {
  slug: 'simple-made-easy',
  title: 'Simple Made Easy',
  authors: ['Rich Hickey'],
  format: 'talk',
  link: 'https://www.infoq.com/presentations/Simple-Made-Easy/',
  added: '2026-09-30T23:30:00.000Z',
  takeaway: 'Simple is not the same as easy.',
};

const ALL = [BOOK, ARTICLE, TALK];

interface RenderOptions {
  recommendations?: Recommendation[];
  initialFormat?: Format;
  initialOpenSlug?: string;
}

const renderShelf = ({
  recommendations = ALL,
  initialFormat,
  initialOpenSlug,
}: RenderOptions = {}): string =>
  renderToStaticMarkup(
    <Shelf
      recommendations={recommendations}
      initialFormat={initialFormat}
      initialOpenSlug={initialOpenSlug}
    />
  );

const decodeEntities = (text: string): string =>
  text
    .replaceAll('&#x27;', "'")
    .replaceAll('&quot;', '"')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');

/** The ASCII art of every spine, in Shelf order, one string per line. */
const spineArt = (html: string): string[][] =>
  Array.from(html.matchAll(/<pre[^>]*>([\s\S]*?)<\/pre>/g), (match) =>
    decodeEntities((match[1] ?? '').replaceAll(/<[^>]+>/g, '')).split('\n')
  );

describe('Shelf', () => {
  it('draws a book with === bands near the top and bottom', () => {
    const [art = []] = spineArt(renderShelf({ recommendations: [BOOK] }));

    expect(art[0]).toBe('.---.');
    expect(art[1]).toBe('|===|');
    expect(art.at(-2)).toBe('|===|');
    expect(art.at(-1)).toBe("'---'");
    expect(art.filter((line) => line === '|===|')).toHaveLength(2);
  });

  it('draws an article narrower, with a ~~ cap', () => {
    const [art = []] = spineArt(renderShelf({ recommendations: [ARTICLE] }));

    expect(art[0]).toBe('.--.');
    expect(art[1]).toBe('|~~|');
    expect(art.at(-2)).toBe('|  |');
    expect(art.at(-1)).toBe("'--'");
  });

  it('draws a talk with a [ ] label and a --- line under it', () => {
    const [art = []] = spineArt(renderShelf({ recommendations: [TALK] }));

    expect(art.slice(0, 3)).toEqual(['.---.', '|[ ]|', '|---|']);
    expect(art.at(-1)).toBe("'---'");
    expect(art).not.toContain('|===|');
  });

  it('keeps every spine between 14 and 20 lines tall', () => {
    for (const art of spineArt(renderShelf())) {
      expect(art.length).toBeGreaterThanOrEqual(14);
      expect(art.length).toBeLessThanOrEqual(20);
    }
  });

  it('makes each spine a button named by its title, closed by default', () => {
    const html = renderShelf();

    for (const { title } of ALL) {
      expect(html).toMatch(
        new RegExp(`<button[^>]*aria-expanded="false"[^>]*>(?:(?!</button>).)*${title}`, 's')
      );
    }
    expect(html).not.toContain('aria-expanded="true"');
  });

  it('marks only the opened spine as expanded', () => {
    const html = renderShelf({ initialOpenSlug: ARTICLE.slug });

    expect(html.match(/aria-expanded="true"/g)).toHaveLength(1);
    expect(html).toMatch(
      new RegExp(`<button[^>]*aria-expanded="true"[^>]*>(?:(?!</button>).)*${ARTICLE.title}`, 's')
    );
  });
});
