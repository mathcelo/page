import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import { AUTHOR_NAME } from '@/content/resume';
import { formatNoteDate, readNoteBySlug, readNotes } from './notes';

const fixtureDirectories: string[] = [];

const makeFixtureDirectory = (): string => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'notes-test-'));
  fixtureDirectories.push(directory);
  return directory;
};

const writeFixtureFile = (directory: string, filename: string, lines: string[]): void => {
  fs.writeFileSync(path.join(directory, filename), lines.join('\n'));
};

const writeFixtureNote = (
  directory: string,
  filename: string,
  frontmatter: string[],
  body = ''
): void => {
  writeFixtureFile(directory, filename, ['---', ...frontmatter, '---', '', body]);
};

const COMPLETE_FRONTMATTER = [
  'title: "A Complete Note"',
  'date: "2026-01-15"',
  'excerpt: "Short excerpt."',
];

afterEach(() => {
  for (const directory of fixtureDirectories.splice(0)) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

describe('readNotes', () => {
  it('returns notes newest first', () => {
    const directory = makeFixtureDirectory();
    writeFixtureNote(directory, 'older.mdx', [
      'title: "Older"', 'date: "2026-01-01"', 'excerpt: "Old."',
    ]);
    writeFixtureNote(directory, 'newer.mdx', [
      'title: "Newer"', 'date: "2026-03-01"', 'excerpt: "New."',
    ]);

    expect(readNotes(directory).map((note) => note.slug)).toEqual(['newer', 'older']);
  });

  it('orders same-date notes by title, A to Z', () => {
    const directory = makeFixtureDirectory();
    writeFixtureNote(directory, 'a.mdx', ['title: "Gamma"', 'date: "2026-01-01"', 'excerpt: "G."']);
    writeFixtureNote(directory, 'b.mdx', ['title: "Alpha"', 'date: "2026-01-01"', 'excerpt: "A."']);
    writeFixtureNote(directory, 'c.mdx', ['title: "Beta"', 'date: "2026-01-01"', 'excerpt: "B."']);

    expect(readNotes(directory).map((note) => note.title)).toEqual(['Alpha', 'Beta', 'Gamma']);
  });

  it('ignores files that are not .mdx', () => {
    const directory = makeFixtureDirectory();
    writeFixtureNote(directory, 'kept.mdx', COMPLETE_FRONTMATTER);
    writeFixtureFile(directory, 'draft.md', ['not a note']);
    writeFixtureFile(directory, 'notes.txt', ['not a note']);

    expect(readNotes(directory).map((note) => note.slug)).toEqual(['kept']);
  });

  it('reads every frontmatter field and the body', () => {
    const directory = makeFixtureDirectory();
    writeFixtureNote(
      directory,
      'complete.mdx',
      [...COMPLETE_FRONTMATTER, 'tags:', '  - security', '  - rust'],
      'Body text.'
    );

    const [note] = readNotes(directory);
    expect(note).toMatchObject({
      slug: 'complete',
      title: 'A Complete Note',
      date: '2026-01-15T00:00:00.000Z',
      excerpt: 'Short excerpt.',
      tags: ['security', 'rust'],
    });
    expect(note?.content.trim()).toBe('Body text.');
  });

  it('normalises an unquoted YAML date to ISO 8601', () => {
    const directory = makeFixtureDirectory();
    writeFixtureNote(directory, 'yaml-date.mdx', [
      'title: "Dated"', 'date: 2026-01-15', 'excerpt: "Unquoted date."',
    ]);

    expect(readNotes(directory)[0]?.date).toBe('2026-01-15T00:00:00.000Z');
  });

  it('defaults tags to an empty list', () => {
    const directory = makeFixtureDirectory();
    writeFixtureNote(directory, 'tagless.mdx', COMPLETE_FRONTMATTER);

    expect(readNotes(directory)[0]?.tags).toEqual([]);
  });

  it('defaults authors to Marcelo', () => {
    const directory = makeFixtureDirectory();
    writeFixtureNote(directory, 'solo.mdx', COMPLETE_FRONTMATTER);

    expect(readNotes(directory)[0]?.authors).toEqual([AUTHOR_NAME]);
  });

  it('keeps listed authors', () => {
    const directory = makeFixtureDirectory();
    writeFixtureNote(directory, 'joint.mdx', [
      ...COMPLETE_FRONTMATTER, 'authors:', '  - Anish Naik', `  - ${AUTHOR_NAME}`,
    ]);

    expect(readNotes(directory)[0]?.authors).toEqual(['Anish Naik', AUTHOR_NAME]);
  });
});

const INVALID_FRONTMATTER: { case: string; frontmatter: string[]; field: string }[] = [
  {
    case: 'a missing title',
    frontmatter: ['date: "2026-01-15"', 'excerpt: "E."'],
    field: 'title',
  },
  {
    case: 'an empty title',
    frontmatter: ['title: ""', 'date: "2026-01-15"', 'excerpt: "E."'],
    field: 'title',
  },
  {
    case: 'a numeric title',
    frontmatter: ['title: 42', 'date: "2026-01-15"', 'excerpt: "E."'],
    field: 'title',
  },
  {
    case: 'a missing date',
    frontmatter: ['title: "T"', 'excerpt: "E."'],
    field: 'date',
  },
  {
    case: 'an unparseable date',
    frontmatter: ['title: "T"', 'date: "next tuesday"', 'excerpt: "E."'],
    field: 'date',
  },
  {
    case: 'a bare-year date, which YAML reads as a number',
    frontmatter: ['title: "T"', 'date: 2026', 'excerpt: "E."'],
    field: 'date',
  },
  {
    case: 'a missing excerpt',
    frontmatter: ['title: "T"', 'date: "2026-01-15"'],
    field: 'excerpt',
  },
  {
    case: 'a blank excerpt',
    frontmatter: ['title: "T"', 'date: "2026-01-15"', 'excerpt: "  "'],
    field: 'excerpt',
  },
  {
    case: 'tags written as a single string',
    frontmatter: [...COMPLETE_FRONTMATTER, 'tags: security'],
    field: 'tags',
  },
  {
    case: 'a tag that is not a string',
    frontmatter: [...COMPLETE_FRONTMATTER, 'tags:', '  - security', '  - 42'],
    field: 'tags',
  },
  {
    case: 'authors written as a single string',
    frontmatter: [...COMPLETE_FRONTMATTER, `authors: ${AUTHOR_NAME}`],
    field: 'authors',
  },
  {
    case: 'an empty author list',
    frontmatter: [...COMPLETE_FRONTMATTER, 'authors: []'],
    field: 'authors',
  },
  {
    case: 'an author that is not a string',
    frontmatter: [...COMPLETE_FRONTMATTER, 'authors:', '  - null'],
    field: 'authors',
  },
];

describe('readNotes frontmatter checks', () => {
  it.each(INVALID_FRONTMATTER)('rejects $case, naming the file and field', (example) => {
    const directory = makeFixtureDirectory();
    writeFixtureNote(directory, 'valid.mdx', COMPLETE_FRONTMATTER);
    writeFixtureNote(directory, 'broken-note.mdx', example.frontmatter);

    expect(() => readNotes(directory)).toThrow(
      new RegExp(`broken-note\\.mdx.*'${example.field}'`)
    );
  });

  it('rejects a file with no frontmatter, naming the file', () => {
    const directory = makeFixtureDirectory();
    writeFixtureFile(directory, 'bare.mdx', ['Just prose, no frontmatter.']);

    expect(() => readNotes(directory)).toThrow(/bare\.mdx.*'title'/);
  });

  it('rejects frontmatter that is not valid YAML', () => {
    const directory = makeFixtureDirectory();
    writeFixtureNote(directory, 'broken.mdx', ['title: [unclosed']);

    expect(() => readNotes(directory)).toThrow();
  });
});

describe('readNoteBySlug', () => {
  it('returns the note with its body', () => {
    const directory = makeFixtureDirectory();
    writeFixtureNote(directory, 'findable.mdx', COMPLETE_FRONTMATTER, 'Found body.');

    const note = readNoteBySlug('findable', directory);
    expect(note?.title).toBe('A Complete Note');
    expect(note?.content.trim()).toBe('Found body.');
  });

  it('returns null when no note has the slug', () => {
    const directory = makeFixtureDirectory();
    writeFixtureNote(directory, 'present.mdx', COMPLETE_FRONTMATTER);

    expect(readNoteBySlug('missing', directory)).toBeNull();
  });
});

describe('the notes folder', () => {
  it('holds at least one note, and every note in it passes the checks', () => {
    expect(readNotes().length).toBeGreaterThan(0);
  });
});

describe('formatNoteDate', () => {
  it('formats an ISO timestamp as a short US date', () => {
    expect(formatNoteDate('2026-01-15T00:00:00.000Z')).toBe('Jan 15, 2026');
  });

  it('formats in UTC so late-evening timestamps keep their day', () => {
    expect(formatNoteDate('2026-01-15T23:59:00.000Z')).toBe('Jan 15, 2026');
  });
});
