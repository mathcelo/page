import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import { formatDateLine, readRecommendations } from './recommendations';

const fixtureDirectories: string[] = [];

const makeFixtureDirectory = (): string => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'recommendations-test-'));
  fixtureDirectories.push(directory);
  return directory;
};

const writeFixtureFile = (directory: string, filename: string, lines: string[]): void => {
  fs.writeFileSync(path.join(directory, filename), lines.join('\n'));
};

const writeRecommendation = (
  directory: string,
  filename: string,
  frontmatter: string[],
  takeaway = 'Worth your time.'
): void => {
  writeFixtureFile(directory, filename, ['---', ...frontmatter, '---', takeaway]);
};

const completeFrontmatter = (overrides: Record<string, string> = {}): string[] =>
  Object.entries({
    title: '"A Complete Recommendation"',
    authors: '[Ada Lovelace]',
    format: 'article',
    link: 'https://example.com/piece',
    added: '2026-11-20',
    ...overrides,
  }).map(([field, value]) => `${field}: ${value}`);

const withoutField = (field: string): string[] =>
  completeFrontmatter().filter((line) => !line.startsWith(`${field}:`));

afterEach(() => {
  for (const directory of fixtureDirectories.splice(0)) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

describe('readRecommendations', () => {
  it('returns Recommendations newest first by the day they were added', () => {
    const directory = makeFixtureDirectory();
    writeRecommendation(directory, 'older.md', completeFrontmatter({ added: '2026-01-01' }));
    writeRecommendation(directory, 'newest.md', completeFrontmatter({ added: '2026-11-20' }));
    writeRecommendation(directory, 'middle.md', completeFrontmatter({ added: '2026-06-15' }));

    expect(readRecommendations(directory).map((entry) => entry.slug)).toEqual([
      'newest',
      'middle',
      'older',
    ]);
  });

  it('reads every field, with the body as the Takeaway', () => {
    const directory = makeFixtureDirectory();
    writeFixtureFile(directory, 'ambitious.md', [
      '---',
      'title: "How to Be More Ambitious: A Tutorial for Humans with Models"',
      'authors: [Felix Rieseberg, Ada Lovelace]',
      'format: talk',
      'link: https://example.com/ambitious',
      'added: 2026-11-20',
      '---',
      '',
      'First sentence.',
      'Second sentence.',
      '',
    ]);

    expect(readRecommendations(directory)).toEqual([
      {
        slug: 'ambitious',
        title: 'How to Be More Ambitious: A Tutorial for Humans with Models',
        authors: ['Felix Rieseberg', 'Ada Lovelace'],
        format: 'talk',
        link: 'https://example.com/ambitious',
        added: '2026-11-20T00:00:00.000Z',
        takeaway: 'First sentence.\nSecond sentence.',
      },
    ]);
  });

  it('orders Recommendations added the same day by title, A to Z', () => {
    const directory = makeFixtureDirectory();
    writeRecommendation(directory, 'a.md', completeFrontmatter({ title: 'Gamma' }));
    writeRecommendation(directory, 'b.md', completeFrontmatter({ title: 'Alpha' }));
    writeRecommendation(directory, 'c.md', completeFrontmatter({ title: 'Beta' }));

    expect(readRecommendations(directory).map((entry) => entry.title)).toEqual([
      'Alpha',
      'Beta',
      'Gamma',
    ]);
  });

  it('returns nothing for an empty folder', () => {
    expect(readRecommendations(makeFixtureDirectory())).toEqual([]);
  });

  it('ignores files that are not .md', () => {
    const directory = makeFixtureDirectory();
    writeRecommendation(directory, 'kept.md', completeFrontmatter());
    writeFixtureFile(directory, 'draft.mdx', ['not a Recommendation']);
    writeFixtureFile(directory, 'notes.txt', ['not a Recommendation']);

    expect(readRecommendations(directory).map((entry) => entry.slug)).toEqual(['kept']);
  });
});

describe('readRecommendations validation', () => {
  it.each(['title', 'authors', 'format', 'link', 'added'])(
    "throws naming the file when '%s' is missing",
    (field) => {
      const directory = makeFixtureDirectory();
      writeRecommendation(directory, 'broken.md', withoutField(field));

      expect(() => readRecommendations(directory)).toThrow(
        new RegExp(`^broken\\.md: frontmatter '${field}' must be`)
      );
    }
  );

  it.each(['podcast', 'Book', 'books'])("throws when format is '%s'", (format) => {
    const directory = makeFixtureDirectory();
    writeRecommendation(directory, 'typo.md', completeFrontmatter({ format }));

    expect(() => readRecommendations(directory)).toThrow(
      "typo.md: frontmatter 'format' must be one of book, article, talk"
    );
  });

  it.each(['book', 'article', 'talk'])("accepts format '%s'", (format) => {
    const directory = makeFixtureDirectory();
    writeRecommendation(directory, 'fine.md', completeFrontmatter({ format }));

    expect(readRecommendations(directory)[0]?.format).toBe(format);
  });

  it.each(['"yesterday"', '"2026-13-01"', '2026', 'true'])("throws when added is %s", (added) => {
    const directory = makeFixtureDirectory();
    writeRecommendation(directory, 'undated.md', completeFrontmatter({ added }));

    expect(() => readRecommendations(directory)).toThrow(
      `undated.md: frontmatter 'added' must be a date such as "2026-11-20"`
    );
  });

  it('accepts a quoted date', () => {
    const directory = makeFixtureDirectory();
    writeRecommendation(directory, 'quoted.md', completeFrontmatter({ added: '"2026-11-20"' }));

    expect(readRecommendations(directory)[0]?.added).toBe('2026-11-20T00:00:00.000Z');
  });

  it.each([['empty', ''], ['blank', '  \n\t\n']])('throws when the Takeaway is %s', (_, body) => {
    const directory = makeFixtureDirectory();
    writeRecommendation(directory, 'silent.md', completeFrontmatter(), body);

    expect(() => readRecommendations(directory)).toThrow(
      "silent.md: the body must hold the Takeaway: a few sentences on why it is worth " +
        "someone's time"
    );
  });
  it.each(['example.com/piece', 'ftp://example.com/piece', 'javascript:alert(1)'])(
    "throws when link is '%s'",
    (link) => {
      const directory = makeFixtureDirectory();
      writeRecommendation(directory, 'offline.md', completeFrontmatter({ link }));

      expect(() => readRecommendations(directory)).toThrow(
        `offline.md: frontmatter 'link' must be a web address such as "https://example.com/piece"`
      );
    }
  );
});

describe('readRecommendations note links', () => {
  const writeNotes = (): string => {
    const notesDirectory = makeFixtureDirectory();
    writeFixtureFile(notesDirectory, 'my-thoughts.mdx', [
      '---',
      'title: "My Thoughts"',
      'date: "2026-11-21"',
      'excerpt: "Longer thoughts."',
      '---',
      'Body.',
    ]);
    writeFixtureFile(notesDirectory, 'elsewhere.mdx', [
      '---',
      'title: "Elsewhere"',
      'date: "2026-11-21"',
      'excerpt: "Published elsewhere."',
      'publisher: "Trail of Bits"',
      'url: "https://example.com/elsewhere"',
      '---',
    ]);
    return notesDirectory;
  };

  it('leaves noteSlug out when there is no note', () => {
    const directory = makeFixtureDirectory();
    writeRecommendation(directory, 'plain.md', completeFrontmatter());

    expect(readRecommendations(directory, writeNotes())[0]).not.toHaveProperty('noteSlug');
  });

  it("links to one of Marcelo's Notes by its slug", () => {
    const directory = makeFixtureDirectory();
    writeRecommendation(directory, 'linked.md', completeFrontmatter({ note: 'my-thoughts' }));

    expect(readRecommendations(directory, writeNotes())[0]?.noteSlug).toBe('my-thoughts');
  });

  it.each(['no-such-note', 'elsewhere'])("throws when note '%s' has no page here", (note) => {
    const directory = makeFixtureDirectory();
    writeRecommendation(directory, 'dangling.md', completeFrontmatter({ note }));

    expect(() => readRecommendations(directory, writeNotes())).toThrow(
      `dangling.md: frontmatter 'note' must be the slug of a Note with a page on this site; ` +
        `"${note}" is not one`
    );
  });
});

describe('formatDateLine', () => {
  it.each([
    ['book', 'I read it in Nov 2026'],
    ['article', 'I read it in Nov 2026'],
    ['talk', 'I watched it in Nov 2026'],
  ] as const)('says how Marcelo took in a %s', (format, line) => {
    expect(formatDateLine({ format, added: '2026-11-20T00:00:00.000Z' })).toBe(line);
  });

  it('uses the UTC month on the first day of a month', () => {
    expect(formatDateLine({ format: 'book', added: '2026-12-01T00:00:00.000Z' })).toBe(
      'I read it in Dec 2026'
    );
  });

  it('uses the UTC month on the last moment of a month', () => {
    expect(formatDateLine({ format: 'talk', added: '2026-12-31T23:59:59.999Z' })).toBe(
      'I watched it in Dec 2026'
    );
  });
});


describe('the Shelf folder', () => {
  it('holds valid Recommendations', () => {
    expect(readRecommendations().length).toBeGreaterThan(0);
  });
});
