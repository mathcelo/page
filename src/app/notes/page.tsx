import type { Metadata } from 'next';
import React from 'react';
import { formatNoteDate, readNotes } from '@/app/notes/notes';
import AuthorList from '@/app/components/AuthorList';
import ListingEntry from '@/app/components/ListingEntry';
import ShellPrompt from '@/app/components/ShellPrompt';
import { EXTERNAL_WRITING } from '@/content/resume';

const NOTES_INTRO =
  'A running collection of work and ideas.';

export const metadata: Metadata = {
  title: 'Notes',
  description: NOTES_INTRO,
};

const EntryMeta = ({ date, source, tags }: {
  date: string;
  source?: string;
  tags: readonly string[];
}): React.ReactElement => (
  <>
    <time dateTime={date}>{formatNoteDate(date)}</time>
    {source && <span className='block text-rust'>{source}</span>}
    {tags.length > 0 && <span className='block text-teal'>{tags.join(' · ')}</span>}
  </>
);

const NotesIndexPage = (): React.ReactElement => {
  const notes = readNotes();

  return (
    <div className='px-5 py-10 compact:px-10 compact:py-14'>
      <p className='text-[0.9375rem]'><ShellPrompt command='ls -t notes/' /></p>
      <h1 className={[
        'mt-5 text-[clamp(2.5rem,9vw,4.5rem)] font-medium leading-none',
        'tracking-[-0.06em]',
      ].join(' ')}>
        Notes
      </h1>
      <p className='mt-4 max-w-[48ch] font-sans text-lg leading-[1.7] text-copy'>
        {NOTES_INTRO}
      </p>
      <div
        aria-hidden='true'
        className={[
          'mt-12 hidden grid-cols-[13rem_minmax(0,1fr)] gap-8 pb-2 text-xs uppercase',
          'tracking-[0.08em] text-meta wide:grid',
        ].join(' ')}
      >
        <span>date / source</span>
        <span>title</span>
      </div>
      <ul className='mt-10 border-b border-rule wide:mt-0'>
        {EXTERNAL_WRITING.map((entry) => (
          <ListingEntry
            key={entry.url}
            href={entry.url}
            title={entry.title}
            meta={
              <EntryMeta
                date={entry.date}
                source={entry.source}
                tags={entry.tags}
              />
            }
            detail={<AuthorList authors={entry.authors} />}
            headingLevel='h2'
            external
          />
        ))}
        {notes.map((note) => (
          <ListingEntry
            key={note.slug}
            href={`/notes/${note.slug}`}
            title={note.title}
            meta={
              <EntryMeta date={note.date} tags={note.tags} />
            }
            detail={note.excerpt}
            headingLevel='h2'
          />
        ))}
      </ul>
    </div>
  );
};

export default NotesIndexPage;
