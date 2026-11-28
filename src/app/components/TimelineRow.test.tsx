import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { TimelineEntry } from '@/content/resume';
import TimelineRow from './TimelineRow';

const entryWithChip = (chip: TimelineEntry['chips'][number]): TimelineEntry => ({
  period: '2025 —',
  role: 'Security Engineer, Trail of Bits',
  meta: 'full-time · remote',
  description: 'Audits.',
  chips: [chip],
});

const renderEntry = (entry: TimelineEntry): string =>
  renderToStaticMarkup(<TimelineRow entry={entry} current={false} />);

describe('TimelineRow', () => {
  it("links a chip naming a note to that note's url", () => {
    const html = renderEntry(entryWithChip({
      label: 'Your AI agent fixed the bug',
      highlighted: true,
      noteSlug: 'your-ai-agent-fixed-the-bug',
    }));

    expect(html).toContain(
      'href="https://blog.trailofbits.com/2026/10/21/' +
        'your-ai-agent-fixed-the-bug-but-what-else-did-it-change/"'
    );
  });

  it('rejects a chip naming a note that does not exist, naming the slug', () => {
    const entry = entryWithChip({ label: 'Missing', highlighted: true, noteSlug: 'no-such-note' });

    expect(() => renderEntry(entry)).toThrow(/'no-such-note'.*no-such-note\.mdx/);
  });
});
