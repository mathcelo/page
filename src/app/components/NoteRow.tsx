import React from 'react';
import AuthorList from '@/app/components/AuthorList';
import ListingEntry from '@/app/components/ListingEntry';
import { formatNoteDate } from '@/app/notes/notes';
import type { Note } from '@/app/notes/notes';
import { AUTHOR_NAME } from '@/content/resume';

interface NoteRowProps {
  note: Note;
  /** Heading level for the title, so the outline stays correct on each page. */
  headingLevel: 'h2' | 'h3';
}

const hasCoAuthor = (note: Note): boolean => note.authors.some((author) => author !== AUTHOR_NAME);

const NoteMeta = ({ note }: { note: Note }): React.ReactElement => (
  <>
    <time dateTime={note.date}>{formatNoteDate(note.date)}</time>
    {note.publisher !== AUTHOR_NAME && (
      <span className='block text-rust'>{note.publisher}</span>
    )}
    {note.tags.length > 0 && <span className='block text-teal'>{note.tags.join(' · ')}</span>}
  </>
);

const NoteDetail = ({ note }: { note: Note }): React.ReactElement => (
  <>
    {note.excerpt}
    {hasCoAuthor(note) && (
      <span className='mt-1 block text-meta'><AuthorList authors={note.authors} /></span>
    )}
  </>
);

/**
 * One note in a listing, drawn the same way wherever notes are listed.
 *
 * Marcelo's notes link to their page on this site; notes from other publishers link out.
 */
const NoteRow = ({ note, headingLevel }: NoteRowProps): React.ReactElement => (
  <ListingEntry
    href={note.kind === 'own' ? `/notes/${note.slug}` : note.url}
    title={note.title}
    meta={<NoteMeta note={note} />}
    detail={<NoteDetail note={note} />}
    headingLevel={headingLevel}
    external={note.kind === 'other-publisher'}
  />
);

export default NoteRow;
