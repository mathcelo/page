import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import matter from 'gray-matter';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

import { readNotes } from '@/app/notes/notes';
import { createNote, formatDate, generateFrontmatter, slugify } from './new-post';

const fixtureDirectories: string[] = [];

const makeFixtureDirectory = (): string => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'new-post-test-'));
  fixtureDirectories.push(directory);
  return directory;
};

const fillInExcerpt = (filepath: string, excerpt: string): void => {
  const text = fs.readFileSync(filepath, 'utf8');
  fs.writeFileSync(filepath, text.replace('excerpt: ""', `excerpt: ${JSON.stringify(excerpt)}`));
};

afterEach(() => {
  for (const directory of fixtureDirectories.splice(0)) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

describe('slugify', () => {
  it('lowercases and replaces spaces with hyphens', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });

  it('collapses runs of punctuation and whitespace into one hyphen', () => {
    expect(slugify("Rust's  Borrow -- Checker!")).toBe('rust-s-borrow-checker');
  });

  it('strips leading and trailing separators', () => {
    expect(slugify('  Hello, World!  ')).toBe('hello-world');
  });

  it('keeps digits', () => {
    expect(slugify('Top 10 Tips for 2026')).toBe('top-10-tips-for-2026');
  });

  it('drops accented letters rather than transliterating them', () => {
    expect(slugify('Café Déjà Vu')).toBe('caf-d-j-vu');
  });

  it('returns an empty string when nothing alphanumeric survives', () => {
    expect(slugify('¡¿!? 🎉')).toBe('');
  });

  it('returns an empty string for empty input', () => {
    expect(slugify('')).toBe('');
  });
});

describe('formatDate', () => {
  it('formats a date as YYYY-MM-DD', () => {
    expect(formatDate(new Date(Date.UTC(2026, 0, 5)))).toBe('2026-01-05');
  });

  it('zero-pads month and day', () => {
    expect(formatDate(new Date(Date.UTC(2026, 8, 9)))).toBe('2026-09-09');
  });

  it('uses the UTC day, not the local one', () => {
    expect(formatDate(new Date('2026-08-17T23:59:00.000Z'))).toBe('2026-08-17');
  });
});

describe('generateFrontmatter', () => {
  const text = generateFrontmatter({
    title: 'My Note',
    date: '2026-08-18',
    excerpt: '',
    tags: [],
  });

  it('opens and closes the frontmatter block, leaving a blank line for the body', () => {
    expect(text.startsWith('---\n')).toBe(true);
    expect(text.endsWith('---\n\n')).toBe(true);
  });

  it('round-trips through gray-matter with the title intact', () => {
    expect(matter(text).data.title).toBe('My Note');
  });

  it('quotes every value', () => {
    expect(text).toContain('title: "My Note"\n');
    expect(text).toContain('date: "2026-08-18"\n');
    expect(text).toContain('excerpt: ""\n');
  });

  it('leaves the excerpt empty and the tag list empty', () => {
    const { data } = matter(text);
    expect(data.excerpt).toBe('');
    expect(data.tags).toEqual([]);
  });

  it('writes the tags it is given', () => {
    const tagged = generateFrontmatter({
      title: 'My Note',
      date: '2026-08-18',
      excerpt: '',
      tags: ['rust', 'type: systems'],
    });

    expect(matter(tagged).data.tags).toEqual(['rust', 'type: systems']);
  });

  it('produces no body content', () => {
    expect(matter(text).content.trim()).toBe('');
  });
});

describe('createNote', () => {
  it('writes a slugified .mdx file into the given directory and returns its path', () => {
    const directory = makeFixtureDirectory();

    const filepath = createNote('  Spaces & Symbols!! ', directory);

    expect(filepath).toBe(path.join(directory, 'spaces-symbols.mdx'));
    expect(fs.existsSync(filepath)).toBe(true);
  });

  it("stamps the note with today's date and the untouched title", () => {
    const directory = makeFixtureDirectory();
    const before = formatDate(new Date());

    const filepath = createNote('Hygiene Probe Note', directory);
    const after = formatDate(new Date());

    const { data } = matter(fs.readFileSync(filepath, 'utf8'));
    expect(data.title).toBe('Hygiene Probe Note');
    expect([before, after]).toContain(data.date);
  });

  it('refuses to overwrite an existing note, naming the clashing path', () => {
    const directory = makeFixtureDirectory();
    createNote('Hygiene Probe Note', directory);

    expect(() => createNote('Hygiene Probe Note', directory)).toThrow(
      /already exists at .*hygiene-probe-note\.mdx/
    );
  });

  it('rejects titles that slugify to an empty string instead of writing ".mdx"', () => {
    const directory = makeFixtureDirectory();

    expect(() => createNote('¡¿!? 🎉', directory)).toThrow(/no letters or digits/);
    expect(fs.readdirSync(directory)).toEqual([]);
  });

  it('treats titles that slugify identically as the same note', () => {
    const directory = makeFixtureDirectory();
    createNote('Hello, World!', directory);

    expect(() => createNote('HELLO world', directory)).toThrow(/already exists/);
  });

  it('writes a note the notes module reads back once the excerpt is filled in', () => {
    const directory = makeFixtureDirectory();

    const filepath = createNote('Rust: borrow checker #2', directory);
    fillInExcerpt(filepath, 'Why the borrow checker rejects this.');

    const [note] = readNotes(directory);
    expect(note.title).toBe('Rust: borrow checker #2');
    expect(note.slug).toBe('rust-borrow-checker-2');
    expect(note.excerpt).toBe('Why the borrow checker rejects this.');
  });
});

describe('new-post command', () => {
  const repositoryRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  const tsx = path.join(repositoryRoot, 'node_modules', '.bin', 'tsx');

  it("writes the note into the notes module's folder under the working directory", () => {
    const workingDirectory = makeFixtureDirectory();
    const notesFolder = path.join(workingDirectory, 'src', 'content', 'notes');
    fs.mkdirSync(notesFolder, { recursive: true });

    execFileSync(
      tsx,
      [
        '--tsconfig',
        path.join(repositoryRoot, 'tsconfig.json'),
        path.join(repositoryRoot, 'scripts', 'new-post.ts'),
        'Rust: borrow checker #2',
      ],
      { cwd: workingDirectory }
    );

    expect(fs.readdirSync(notesFolder)).toEqual(['rust-borrow-checker-2.mdx']);
  });
});
