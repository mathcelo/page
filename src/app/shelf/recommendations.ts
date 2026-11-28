import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { NOTES_CONTENT_DIRECTORY, readOwnNotes } from '@/app/notes/notes';
import { FORMATS, isFormat, type Format, type Recommendation } from '@/app/shelf/recommendation';

export const SHELF_CONTENT_DIRECTORY = path.join(process.cwd(), 'src', 'content', 'shelf');

const RECOMMENDATION_EXTENSION = '.md';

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

const isTextList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((entry) => typeof entry === 'string');

const readAuthors = (frontmatter: Frontmatter, filename: string): string[] => {
  const value = frontmatter.authors;
  if (!isTextList(value) || value.length === 0) {
    throw invalidField(filename, 'authors', 'a non-empty list of strings');
  }
  return value;
};

const WEB_PROTOCOLS = new Set(['http:', 'https:']);

const readLink = (frontmatter: Frontmatter, filename: string): string => {
  const value = readRequiredText(frontmatter, 'link', filename);
  if (!URL.canParse(value) || !WEB_PROTOCOLS.has(new URL(value).protocol)) {
    throw invalidField(filename, 'link', 'a web address such as "https://example.com/piece"');
  }
  return value;
};

const readFormat = (frontmatter: Frontmatter, filename: string): Format => {
  const value = frontmatter.format;
  if (!isFormat(value)) throw invalidField(filename, 'format', `one of ${FORMATS.join(', ')}`);
  return value;
};

/**
 * gray-matter yields a Date for unquoted YAML dates and a string when quoted. Numbers are
 * rejected: a bare `added: 2026` is YAML integer 2026, which Date reads as milliseconds.
 */
const readAdded = (frontmatter: Frontmatter, filename: string): string => {
  const value = frontmatter.added;
  const parsed =
    value instanceof Date || typeof value === 'string' ? new Date(value) : new Date(Number.NaN);
  if (Number.isNaN(parsed.getTime())) {
    throw invalidField(filename, 'added', 'a date such as "2026-11-20"');
  }
  return parsed.toISOString();
};

const readTakeaway = (content: string, filename: string): string => {
  const takeaway = content.trim();
  if (takeaway === '') {
    throw new Error(
      `${filename}: the body must hold the Takeaway: a few sentences on why it is worth ` +
        "someone's time"
    );
  }
  return takeaway;
};

/** A note may only point at one of Marcelo's Notes: notes from other publishers have no page. */
const readNoteSlug = (
  frontmatter: Frontmatter,
  filename: string,
  ownNoteSlugs: ReadonlySet<string>
): { noteSlug?: string } => {
  if (frontmatter.note === undefined) return {};
  const value = readRequiredText(frontmatter, 'note', filename);
  if (!ownNoteSlugs.has(value)) {
    throw invalidField(
      filename,
      'note',
      `the slug of a Note with a page on this site; "${value}" is not one`
    );
  }
  return { noteSlug: value };
};

const readRecommendation = (
  filename: string,
  directory: string,
  ownNoteSlugs: ReadonlySet<string>
): Recommendation => {
  const { content, data } = matter(fs.readFileSync(path.join(directory, filename), 'utf8'));
  return {
    slug: filename.slice(0, -RECOMMENDATION_EXTENSION.length),
    title: readRequiredText(data, 'title', filename),
    authors: readAuthors(data, filename),
    format: readFormat(data, filename),
    link: readLink(data, filename),
    added: readAdded(data, filename),
    takeaway: readTakeaway(content, filename),
    ...readNoteSlug(data, filename, ownNoteSlugs),
  };
};

const newestFirst = (left: Recommendation, right: Recommendation): number =>
  right.added.localeCompare(left.added) || left.title.localeCompare(right.title);

/**
 * Reads every Recommendation on the Shelf, newest first.
 *
 * Args:
 *   directory: Folder holding the Recommendation files; defaults to the site's shelf folder.
 *   notesDirectory: Folder holding the notes that `note` fields point to; defaults to the site's
 *     notes folder.
 *
 * Returns:
 *   The Recommendations sorted by the day they were added, newest first, then by title A to Z.
 *
 * Raises:
 *   Error: A Recommendation has a missing or invalid field, an empty Takeaway, or a `note` that
 *     is not the slug of one of Marcelo's Notes; the message names the file and the problem.
 */
export const readRecommendations = (
  directory: string = SHELF_CONTENT_DIRECTORY,
  notesDirectory: string = NOTES_CONTENT_DIRECTORY
): Recommendation[] => {
  const ownNoteSlugs = new Set(readOwnNotes(notesDirectory).map((note) => note.slug));
  return fs
    .readdirSync(directory)
    .filter((filename) => filename.endsWith(RECOMMENDATION_EXTENSION))
    .map((filename) => readRecommendation(filename, directory, ownNoteSlugs))
    .sort(newestFirst);
};
