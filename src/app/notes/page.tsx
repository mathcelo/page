import type { Metadata } from 'next';
import React from 'react';
import { readNotes } from '@/app/notes/notes';
import NoteRow from '@/app/components/NoteRow';
import ShellPrompt from '@/app/components/ShellPrompt';

const NOTES_INTRO =
  'A running collection of work and ideas.';

export const metadata: Metadata = {
  title: 'Notes',
  description: NOTES_INTRO,
};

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
        <span>date / publisher</span>
        <span>title</span>
      </div>
      <ul className='mt-10 border-b border-rule wide:mt-0'>
        {notes.map((note) => (
          <NoteRow key={note.slug} note={note} headingLevel='h2' />
        ))}
      </ul>
    </div>
  );
};

export default NotesIndexPage;
