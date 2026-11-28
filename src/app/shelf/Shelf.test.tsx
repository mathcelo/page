import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { Format, Recommendation } from '@/app/shelf/recommendation';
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
  added: '2026-09-30',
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

/** Every button, from its opening tag to its closing tag. */
const buttons = (html: string): string[] =>
  Array.from(html.matchAll(/<button(?:(?!<\/button>)[\s\S])*<\/button>/g), (match) => match[0]);

/** The first button whose content includes `text`. */
const buttonWith = (html: string, text: string): string =>
  buttons(html).find((button) => button.includes(text)) ?? '';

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
      expect(buttonWith(html, `>${title}<`)).toContain('aria-expanded="false"');
    }
    expect(html).not.toContain('aria-expanded="true"');
  });

  it('marks only the opened spine as expanded', () => {
    const html = renderShelf({ initialOpenSlug: ARTICLE.slug });

    expect(html.match(/aria-expanded="true"/g)).toHaveLength(1);
    expect(buttonWith(html, `>${ARTICLE.title}<`)).toContain('aria-expanded="true"');
  });

  it('shows each Format in the legend with its mark and count', () => {
    const html = renderShelf({ recommendations: [BOOK, ARTICLE, TALK, { ...TALK, slug: 'two' }] });

    expect(html).toMatch(/<button[^>]*aria-pressed="true"[^>]*>all 4<\/button>/);
    expect(buttonWith(html, '>|===|')).toMatch(/aria-pressed="false"[\s\S]*books 1/);
    expect(buttonWith(html, '>|~~|')).toMatch(/aria-pressed="false"[\s\S]*articles 1/);
    expect(buttonWith(html, '>|[ ]|')).toMatch(/aria-pressed="false"[\s\S]*talks 2/);
  });

  it('lists the whole Shelf in the prompt when no Format is picked', () => {
    const html = renderShelf();

    expect(html).toContain('>ls -t shelf/<');
    expect(html).not.toContain('grep');
  });

  it('greps the prompt and presses the picked Format', () => {
    const html = renderShelf({ initialFormat: 'talk' });

    expect(html).toContain('>ls -t shelf/ | grep talk<');
    expect(html).toMatch(/<button[^>]*aria-pressed="false"[^>]*>all 3<\/button>/);
    expect(buttonWith(html, '>|[ ]|')).toMatch(/aria-pressed="true"[\s\S]*talks 1/);
  });

  it('dims the other Formats but keeps them on the Shelf', () => {
    const html = renderShelf({ initialFormat: 'talk' });
    const opacityOf = (title: string): string | undefined =>
      /opacity:([0-9.]+)/.exec(buttonWith(html, `>${title}<`))?.[1];

    expect(spineArt(html)).toHaveLength(3);
    expect(opacityOf(BOOK.title)).toBe('0.16');
    expect(opacityOf(ARTICLE.title)).toBe('0.16');
    expect(opacityOf(TALK.title)).toBe('1');
  });

  it('renders what the page puts under the prompt', () => {
    const html = renderToStaticMarkup(
      <Shelf recommendations={ALL}>
        <h1>Shelf</h1>
      </Shelf>
    );

    expect(html.indexOf('ls -t shelf/')).toBeLessThan(html.indexOf('<h1>Shelf</h1>'));
    expect(html.indexOf('<h1>Shelf</h1>')).toBeLessThan(html.indexOf('all 3'));
  });

  it('shows no opened book until one is picked', () => {
    expect(renderShelf()).not.toContain('cat shelf/');
  });

  it('opens the picked book beside its spine, as cat output', () => {
    const html = renderShelf({ initialOpenSlug: ARTICLE.slug });
    const panelAt = html.indexOf('cat shelf/how-to-be-more-ambitious.md');

    expect(panelAt).toBeGreaterThan(html.indexOf(`>${ARTICLE.title}<`));
    expect(panelAt).toBeLessThan(html.indexOf(`>${TALK.title}<`));
    expect(html.match(/cat shelf\//g)).toHaveLength(1);
  });

  it("shows the opened book's title, authors, Format and Takeaway", () => {
    const html = renderShelf({ initialOpenSlug: BOOK.slug });

    expect(html).toContain(`>${BOOK.title}</h2>`);
    expect(html).toContain('David Thomas, Andrew Hunt · book');
    expect(html).toContain('Care about your craft.');
  });

  it('shows each blank-line separated Takeaway paragraph as its own paragraph', () => {
    const takeaway =
      'Care about your craft.\nThink about your work.\n\n  \nDo not live with **broken** windows.';
    const html = renderShelf({
      recommendations: [{ ...BOOK, takeaway }],
      initialOpenSlug: BOOK.slug,
    });

    const paragraphs = Array.from(
      html.matchAll(/<p class="[^"]*font-sans[^"]*">([\s\S]*?)<\/p>/g),
      (match) => match[1]
    );
    expect(paragraphs).toEqual([
      'Care about your craft.\nThink about your work.',
      'Do not live with **broken** windows.',
    ]);
  });

  it('says when Marcelo read a book or article', () => {
    expect(renderShelf({ initialOpenSlug: BOOK.slug })).toContain('I read it in Nov 2026');
    expect(renderShelf({ initialOpenSlug: ARTICLE.slug })).toContain('I read it in Oct 2026');
  });

  it('says when Marcelo watched a talk, by the UTC month', () => {
    expect(renderShelf({ initialOpenSlug: TALK.slug })).toContain('I watched it in Sep 2026');
  });

  it('links out to the piece itself', () => {
    const html = renderShelf({ initialOpenSlug: TALK.slug });

    const link = /<a [^>]*>open ↗<\/a>/.exec(html)?.[0] ?? '';

    expect(link).toContain(`href="${TALK.link}"`);
    expect(link).toContain('target="_blank"');
  });

  it("links to Marcelo's Note only when there is one", () => {
    const withNote = renderShelf({ initialOpenSlug: ARTICLE.slug });

    const noteLink = /<a [^>]*>my note →<\/a>/.exec(withNote)?.[0] ?? '';

    // next/link adds or drops the trailing slash from the build's trailingSlash setting.
    expect(noteLink).toMatch(/href="\/notes\/ambition\/?"/);
    expect(renderShelf({ initialOpenSlug: TALK.slug })).not.toContain('my note');
  });
});
