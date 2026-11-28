/** What a Recommendation is. An academic paper counts as an article. */
export type Format = 'book' | 'article' | 'talk';

/** A book, article or talk by someone else that Marcelo finished and judged worth it. */
export interface Recommendation {
  /** Filename without the `.md` extension. */
  slug: string;
  title: string;
  authors: string[];
  format: Format;
  /** Where to read or watch it. */
  link: string;
  /** The `YYYY-MM-DD` day it went on the Shelf, in UTC; orders the Shelf newest first. */
  added: string;
  /** A few sentences in Marcelo's own words on why it is worth someone's time. */
  takeaway: string;
  /** Slug of a Note that discusses it at length, when there is one. */
  noteSlug?: string;
}

/** Every Format, in the order the Shelf lists them. */
export const FORMATS: readonly Format[] = ['book', 'article', 'talk'];

/** Whether a value read from a file or the command line names a Format. */
export const isFormat = (value: unknown): value is Format =>
  FORMATS.some((format) => format === value);

/** What sets one Format apart on the Shelf. */
export interface FormatFacts {
  /** Characters between a spine's `|` sides. */
  innerWidth: number;
  /** Marks under a spine's top edge, one string per line, each `innerWidth` characters wide. */
  headerMarks: readonly string[];
  /** Marks above a spine's bottom edge, one string per line, each `innerWidth` characters wide. */
  footerMarks: readonly string[];
  /** The Format's name for several of them, as the legend shows it. */
  plural: string;
  /** How Marcelo took it in, as in "I read it in Nov 2026". */
  finishedVerb: string;
}

/** Every per-Format fact, so a new Format is one entry here. */
export const FORMAT_FACTS: Record<Format, FormatFacts> = {
  book: {
    innerWidth: 3,
    headerMarks: ['==='],
    footerMarks: ['==='],
    plural: 'books',
    finishedVerb: 'read',
  },
  article: {
    innerWidth: 2,
    headerMarks: ['~~'],
    footerMarks: [],
    plural: 'articles',
    finishedVerb: 'read',
  },
  talk: {
    innerWidth: 3,
    headerMarks: ['[ ]', '---'],
    footerMarks: [],
    plural: 'talks',
    finishedVerb: 'watched',
  },
};

/**
 * Builds the line in an opened Recommendation that says when Marcelo finished it, in UTC so
 * output does not depend on the build machine's timezone.
 *
 * Args:
 *   recommendation: Its Format and the `YYYY-MM-DD` day it was added to the Shelf.
 *
 * Returns:
 *   "I read it in Nov 2026" for books and articles, "I watched it in Nov 2026" for talks.
 */
export const formatDateLine = ({
  format,
  added,
}: Pick<Recommendation, 'format' | 'added'>): string => {
  const month = new Date(`${added}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
  return `I ${FORMAT_FACTS[format].finishedVerb} it in ${month}`;
};
