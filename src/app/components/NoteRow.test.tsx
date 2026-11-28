import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { OtherPublisherNote, OwnNote } from '@/app/notes/notes';
import { AUTHOR_NAME } from '@/content/resume';
import NoteRow from './NoteRow';

const OWN_NOTE: OwnNote = {
  kind: 'own',
  slug: 'boricua-blocks',
  title: 'Boricua Blocks',
  date: '2026-02-14T00:00:00.000Z',
  excerpt: 'A 3D-printed puzzle map of Puerto Rico.',
  tags: ['fun', '3D-Printer'],
  authors: [AUTHOR_NAME],
  selected: false,
  publisher: AUTHOR_NAME,
  content: 'Body.',
};

const OTHER_PUBLISHER_NOTE: OtherPublisherNote = {
  kind: 'other-publisher',
  slug: 'linked',
  title: 'A Linked Note',
  date: '2026-09-15T00:00:00.000Z',
  excerpt: 'Published elsewhere.',
  tags: ['security'],
  authors: ['Anish Naik', AUTHOR_NAME],
  selected: true,
  publisher: 'Trail of Bits',
  url: 'https://blog.trailofbits.com/2026/09/15/linked/',
};

const renderRow = (
  note: OwnNote | OtherPublisherNote,
  headingLevel: 'h2' | 'h3' = 'h2'
): string => renderToStaticMarkup(<ul><NoteRow note={note} headingLevel={headingLevel} /></ul>);

describe('NoteRow', () => {
  it("links Marcelo's note to its own page", () => {
    const html = renderRow(OWN_NOTE);

    // next/link adds or drops the trailing slash from the build's trailingSlash setting.
    expect(html).toMatch(/href="\/notes\/boricua-blocks\/?"/);
    expect(html).not.toContain('↗');
    expect(html).not.toContain('target="_blank"');
  });

  it('links a note from another publisher out, with the ↗ marker', () => {
    const html = renderRow(OTHER_PUBLISHER_NOTE);

    expect(html).toContain('href="https://blog.trailofbits.com/2026/09/15/linked/"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('↗');
  });

  it('shows the publisher only when it is not Marcelo', () => {
    expect(renderRow(OTHER_PUBLISHER_NOTE)).toContain('Trail of Bits');
    expect(renderRow(OWN_NOTE)).not.toContain(AUTHOR_NAME);
  });

  it('shows authors only when someone co-wrote the note, with Marcelo emphasised', () => {
    const html = renderRow(OTHER_PUBLISHER_NOTE);

    expect(html).toContain('Anish Naik');
    expect(html).toMatch(new RegExp(`<span class="font-medium text-ink">${AUTHOR_NAME}</span>`));
  });

  it('shows the date, tags and excerpt', () => {
    const html = renderRow(OWN_NOTE);

    expect(html).toContain('<time dateTime="2026-02-14T00:00:00.000Z">Feb 14, 2026</time>');
    expect(html).toContain('fun · 3D-Printer');
    expect(html).toContain('A 3D-printed puzzle map of Puerto Rico.');
  });

  it('uses the heading level it is given', () => {
    expect(renderRow(OWN_NOTE, 'h3')).toMatch(/<h3[^>]*>.*Boricua Blocks.*<\/h3>/);
    expect(renderRow(OWN_NOTE, 'h2')).toMatch(/<h2[^>]*>.*Boricua Blocks.*<\/h2>/);
  });
});
