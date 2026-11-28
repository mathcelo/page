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
  /** ISO 8601 date it went on the Shelf; orders the Shelf newest first. */
  added: string;
  /** A few sentences in Marcelo's own words on why it is worth someone's time. */
  takeaway: string;
  /** Slug of a Note that discusses it at length, when there is one. */
  noteSlug?: string;
}
