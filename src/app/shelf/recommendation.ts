/** Every Format, in the order the Shelf lists them. */
export const FORMATS = ['book', 'article', 'talk', 'repository'] as const;

/** What a Recommendation is. An academic paper counts as an article. */
export type Format = (typeof FORMATS)[number];

/** Something by someone else that Marcelo judged worth exploring. */
export interface Recommendation {
  /** Filename without the `.md` extension. */
  slug: string;
  title: string;
  authors: string[];
  format: Format;
  /** Where to find it. */
  link: string;
  /** The `YYYY-MM-DD` day it went on the Shelf, in UTC; orders the Shelf newest first. */
  added: string;
  /** A few sentences in Marcelo's own words on why it is worth someone's time. */
  takeaway: string;
  /** Slug of a Note that discusses it at length, when there is one. */
  noteSlug?: string;
}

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
  /** Text before the month and year in an opened Recommendation. */
  dateLabel: string;
}

/** The spine, filter and date display for each Format. */
export const FORMAT_FACTS: Record<Format, FormatFacts> = {
  book: {
    innerWidth: 3,
    headerMarks: ['==='],
    footerMarks: ['==='],
    plural: 'books',
    dateLabel: 'I read it in',
  },
  article: {
    innerWidth: 2,
    headerMarks: ['~~'],
    footerMarks: [],
    plural: 'articles',
    dateLabel: 'I read it in',
  },
  talk: {
    innerWidth: 3,
    headerMarks: ['[ ]', '---'],
    footerMarks: [],
    plural: 'talks',
    dateLabel: 'I watched it in',
  },
  repository: {
    innerWidth: 3,
    headerMarks: ['{ }'],
    footerMarks: [],
    plural: 'repositories',
    dateLabel: 'Added in',
  },
};

/**
 * Formats the date in an opened Recommendation in UTC for consistent output across builds.
 *
 * Args:
 *   recommendation: Its Format and the `YYYY-MM-DD` day it was added to the Shelf.
 *
 * Returns:
 *   The format's date label followed by the month and year.
 */
export const recommendationDateLine = ({
  format,
  added,
}: Pick<Recommendation, 'format' | 'added'>): string => {
  const month = new Date(`${added}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
  return `${FORMAT_FACTS[format].dateLabel} ${month}`;
};
