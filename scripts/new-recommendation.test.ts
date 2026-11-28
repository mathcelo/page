import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import { readRecommendations } from '@/app/shelf/recommendations';
import { formatDate } from './new-post';
import {
  createRecommendation,
  parseRecommendationArguments,
  type RecommendationFields,
} from './new-recommendation';

const fixtureDirectories: string[] = [];

const makeFixtureDirectory = (): string => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'new-recommendation-test-'));
  fixtureDirectories.push(directory);
  return directory;
};

const makeNotesDirectory = (): string => {
  const directory = makeFixtureDirectory();
  const note = ['---', 'title: "Mine"', 'date: "2026-11-21"', 'excerpt: "Longer."', '---', 'Body.'];
  fs.writeFileSync(path.join(directory, 'my-thoughts.mdx'), note.join('\n'));
  return directory;
};

const FIELDS: RecommendationFields = {
  title: 'How to Be More Ambitious: A Tutorial for Humans with Models',
  authors: ['Felix Rieseberg', 'Ada Lovelace'],
  format: 'article',
  link: 'https://example.com/ambitious',
};

afterEach(() => {
  for (const directory of fixtureDirectories.splice(0)) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

describe('createRecommendation', () => {
  it('writes a file the Shelf loads back, added today, with a placeholder Takeaway', () => {
    const directory = makeFixtureDirectory();
    const before = formatDate(new Date());

    createRecommendation(FIELDS, directory);
    const after = formatDate(new Date());

    const [loaded] = readRecommendations(directory, makeNotesDirectory());
    expect(loaded).toMatchObject({
      title: FIELDS.title,
      authors: ['Felix Rieseberg', 'Ada Lovelace'],
      format: 'article',
      link: 'https://example.com/ambitious',
    });
    expect(loaded).not.toHaveProperty('noteSlug');
    expect([before, after]).toContain(loaded?.added.slice(0, 10));
    expect(loaded?.takeaway).toMatch(/^TODO: /);
  });

  it('names the file after the slugified title and returns its path', () => {
    const directory = makeFixtureDirectory();

    const filepath = createRecommendation(FIELDS, directory);

    expect(filepath).toBe(
      path.join(directory, 'how-to-be-more-ambitious-a-tutorial-for-humans-with-models.md')
    );
    expect(fs.readdirSync(directory)).toEqual([path.basename(filepath)]);
  });

  it('writes the Note slug when one is given', () => {
    const directory = makeFixtureDirectory();

    createRecommendation({ ...FIELDS, noteSlug: 'my-thoughts' }, directory);

    expect(readRecommendations(directory, makeNotesDirectory())[0]?.noteSlug).toBe('my-thoughts');
  });

  it('refuses to overwrite an existing Recommendation, naming the clashing path', () => {
    const directory = makeFixtureDirectory();
    const filepath = createRecommendation(FIELDS, directory);
    fs.writeFileSync(filepath, 'Edited by hand.');

    const title = 'HOW to be more ambitious? A tutorial for humans with models!';
    const sameSlug = { ...FIELDS, title };

    expect(() => createRecommendation(sameSlug, directory)).toThrow(
      /already exists at .*how-to-be-more-ambitious-a-tutorial-for-humans-with-models\.md/
    );
    expect(fs.readFileSync(filepath, 'utf8')).toBe('Edited by hand.');
  });

  it('rejects titles that slugify to an empty string instead of writing ".md"', () => {
    const directory = makeFixtureDirectory();

    expect(() =>
      createRecommendation({ ...FIELDS, title: '¡¿!? 🎉' }, directory)
    ).toThrow(/no letters or digits/);
    expect(fs.readdirSync(directory)).toEqual([]);
  });
});

describe('parseRecommendationArguments', () => {
  const REQUIRED = [
    '--title', 'A Talk', '--author', 'Grace Hopper', '--format', 'talk',
    '--link', 'https://example.com/talk',
  ];

  it('reads every flag, with one --author per author', () => {
    expect(
      parseRecommendationArguments([...REQUIRED, '--author', 'Ada Lovelace', '--note', 'mine'])
    ).toEqual({
      title: 'A Talk',
      authors: ['Grace Hopper', 'Ada Lovelace'],
      format: 'talk',
      link: 'https://example.com/talk',
      noteSlug: 'mine',
    });
  });

  it('leaves noteSlug out without --note', () => {
    expect(parseRecommendationArguments(REQUIRED)).not.toHaveProperty('noteSlug');
  });

  it.each(['--title', '--author', '--format', '--link'])('requires %s', (flag) => {
    const index = REQUIRED.indexOf(flag);
    const missing = REQUIRED.filter((_, position) => position !== index && position !== index + 1);

    expect(() => parseRecommendationArguments(missing)).toThrow(`Missing ${flag}`);
  });

  it('rejects an unknown Format before anything is written', () => {
    const podcast = REQUIRED.map((value) => (value === 'talk' ? 'podcast' : value));

    expect(() => parseRecommendationArguments(podcast)).toThrow(
      '--format must be one of book, article, talk; got "podcast"'
    );
  });

  it('rejects flags it does not know', () => {
    expect(() => parseRecommendationArguments([...REQUIRED, '--tags', 'x'])).toThrow(/--tags/);
  });
});
