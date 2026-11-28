import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { AUTHOR_NAME } from '@/content/resume';

export const NOTES_CONTENT_DIRECTORY = path.join(process.cwd(), 'src', 'content', 'notes');

/** Fields every note carries, whoever published it. */
interface NoteFields {
  slug: string;
  title: string;
  /** ISO 8601 timestamp. */
  date: string;
  excerpt: string;
  tags: string[];
  authors: string[];
  selected: boolean;
}

/** A note Marcelo published on this site; it has its own page. */
export interface OwnNote extends NoteFields {
  kind: 'own';
  publisher: typeof AUTHOR_NAME;
  content: string;
}

/** A note another publisher put out; it links out and has no page here. */
export interface OtherPublisherNote extends NoteFields {
  kind: 'other-publisher';
  publisher: string;
  url: string;
}

export type Note = OwnNote | OtherPublisherNote;

const NOTE_EXTENSION = '.mdx';

type Frontmatter = Record<string, unknown>;

const invalidField = (filename: string, field: string, expected: string): Error =>
  new Error(`${filename}: frontmatter '${field}' must be ${expected}`);

const readRequiredText = (frontmatter: Frontmatter, field: string, filename: string): string => {
  const value = frontmatter[field];
  if (typeof value !== 'string' || value.trim() === '') {
    throw invalidField(filename, field, 'a non-empty string');
  }
  return value;
};

/**
 * gray-matter yields a Date for unquoted YAML dates and a string when quoted. Numbers are
 * rejected: a bare `date: 2026` is YAML integer 2026, which Date reads as milliseconds.
 */
const readDate = (frontmatter: Frontmatter, filename: string): string => {
  const value = frontmatter.date;
  const parsed =
    value instanceof Date || typeof value === 'string' ? new Date(value) : new Date(Number.NaN);
  if (Number.isNaN(parsed.getTime())) {
    throw invalidField(filename, 'date', 'a date such as "2026-01-15"');
  }
  return parsed.toISOString();
};

const isTextList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((entry) => typeof entry === 'string');

const readTags = (frontmatter: Frontmatter, filename: string): string[] => {
  const value = frontmatter.tags ?? [];
  if (!isTextList(value)) throw invalidField(filename, 'tags', 'a list of strings');
  return value;
};

const readAuthors = (frontmatter: Frontmatter, filename: string): string[] => {
  const value = frontmatter.authors ?? [AUTHOR_NAME];
  if (!isTextList(value) || value.length === 0) {
    throw invalidField(filename, 'authors', 'a non-empty list of strings');
  }
  return value;
};

const readSelected = (frontmatter: Frontmatter, filename: string): boolean => {
  const value = frontmatter.selected ?? false;
  if (typeof value !== 'boolean') throw invalidField(filename, 'selected', 'true or false');
  return value;
};

const readFields = (slug: string, data: Frontmatter, filename: string): NoteFields => ({
  slug,
  title: readRequiredText(data, 'title', filename),
  date: readDate(data, filename),
  excerpt: readRequiredText(data, 'excerpt', filename),
  tags: readTags(data, filename),
  authors: readAuthors(data, filename),
  selected: readSelected(data, filename),
});

const WEB_PROTOCOLS = new Set(['http:', 'https:']);

const readUrl = (frontmatter: Frontmatter, filename: string): string => {
  const value = readRequiredText(frontmatter, 'url', filename);
  if (!URL.canParse(value) || !WEB_PROTOCOLS.has(new URL(value).protocol)) {
    throw invalidField(filename, 'url', 'a web address such as "https://example.com/note"');
  }
  return value;
};

/** Marcelo's own notes leave `publisher` out, so naming him is a mistake in the file. */
const readOtherPublisher = (frontmatter: Frontmatter, filename: string): string => {
  const value = readRequiredText(frontmatter, 'publisher', filename);
  if (value === AUTHOR_NAME) {
    throw invalidField(filename, 'publisher', `absent on ${AUTHOR_NAME}'s own notes`);
  }
  return value;
};

/** A note with neither `publisher` nor `url` is Marcelo's; one with both links out. */
const readNote = (filename: string, directory: string): Note => {
  const { content, data } = matter(fs.readFileSync(path.join(directory, filename), 'utf8'));
  const fields = readFields(filename.slice(0, -NOTE_EXTENSION.length), data, filename);
  if (data.publisher === undefined && data.url === undefined) {
    return { ...fields, kind: 'own', publisher: AUTHOR_NAME, content };
  }
  if (content.trim() !== '') {
    throw new Error(
      `${filename}: a note from another publisher must have no body; its text lives at its url`
    );
  }
  return {
    ...fields,
    kind: 'other-publisher',
    publisher: readOtherPublisher(data, filename),
    url: readUrl(data, filename),
  };
};

const newestFirst = (left: Note, right: Note): number =>
  right.date.localeCompare(left.date) || left.title.localeCompare(right.title);

/**
 * Reads every note in the folder, newest first.
 *
 * Args:
 *   directory: Folder holding the note files; defaults to the site's notes folder.
 *
 * Returns:
 *   The notes sorted by date descending, then by title A to Z.
 *
 * Raises:
 *   Error: A note's frontmatter is missing or has an invalid field; the message names both.
 */
export const readNotes = (directory: string = NOTES_CONTENT_DIRECTORY): Note[] =>
  fs
    .readdirSync(directory)
    .filter((filename) => filename.endsWith(NOTE_EXTENSION))
    .map((filename) => readNote(filename, directory))
    .sort(newestFirst);

const isOwnNote = (note: Note): note is OwnNote => note.kind === 'own';

/** Marcelo's notes, newest first: the only notes with a page on this site. */
export const readOwnNotes = (directory: string = NOTES_CONTENT_DIRECTORY): OwnNote[] =>
  readNotes(directory).filter(isOwnNote);

/** Notes marked `selected: true`, from any publisher, newest first. */
export const readSelectedNotes = (directory: string = NOTES_CONTENT_DIRECTORY): Note[] =>
  readNotes(directory).filter((note) => note.selected);

export const readNoteBySlug = (
  slug: string,
  directory: string = NOTES_CONTENT_DIRECTORY
): OwnNote | null => readOwnNotes(directory).find((note) => note.slug === slug) ?? null;

/** Formatted in UTC so output does not depend on the build machine's timezone. */
export const formatNoteDate = (date: string): string =>
  new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
