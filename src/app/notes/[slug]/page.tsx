import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import React from 'react';
import rehypeHighlight from 'rehype-highlight';
import rehypeSlug from 'rehype-slug';
import {
  NOTES_CONTENT_DIRECTORY,
  formatNoteDate,
  formatNoteTags,
  readNoteBySlug,
  readOwnNotes,
} from '@/app/notes/notes';
import type { OwnNote } from '@/app/notes/notes';
import ShellPrompt from '@/app/components/ShellPrompt';
import { mdxComponents } from '@/app/mdx-components';

const BACK_LINK = 'text-sm text-teal underline underline-offset-4 hover:text-rust';

const ARTICLE_STYLE = [
  'prose mt-12 max-w-none font-sans text-base leading-[1.85] compact:text-lg',
  'prose-headings:scroll-mt-24 prose-headings:font-mono prose-headings:font-medium',
  'prose-h2:mt-16 prose-h2:mb-6 prose-h2:text-[1.5rem] prose-h2:leading-[1.25]',
  'prose-h2:tracking-[-0.03em] prose-h3:mt-10 prose-p:my-6 prose-a:underline',
  'prose-a:decoration-accent prose-a:decoration-1 prose-a:underline-offset-4',
  'hover:prose-a:decoration-teal prose-li:my-2',
  'prose-blockquote:bg-canvas prose-blockquote:py-1 prose-blockquote:pr-6 prose-pre:my-8',
  'prose-pre:overflow-x-auto prose-pre:p-5 prose-pre:text-sm prose-pre:leading-7',
  'prose-img:my-0 [&>h2:first-child]:mt-0 [&_table]:block [&_table]:overflow-x-auto',
].join(' ');

export function generateStaticParams(): { slug: string }[] {
  const notes = readOwnNotes();
  if (notes.length === 0) {
    // output: 'export' rejects a route whose generateStaticParams is empty,
    // with an error that names neither this route nor the cause.
    throw new Error(
      `No .mdx notes in ${NOTES_CONTENT_DIRECTORY}; static export needs at least one.`
    );
  }
  return notes.map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const note = readNoteBySlug(slug);
  if (!note) return {};

  return { title: note.title, description: note.excerpt };
}

const NoteHeader = ({ note }: { note: OwnNote }): React.ReactElement => (
  <header className='border-b border-rule pb-10'>
    <Link href='/notes' className={BACK_LINK}>&larr; all notes</Link>
    <p className='mt-8 text-[0.9375rem]'>
      <ShellPrompt command={`cat ${note.slug}.mdx`} path='~/notes' />
    </p>
    <div className='mt-5 flex flex-wrap gap-x-4 gap-y-2 text-[0.8125rem]'>
      <time dateTime={note.date} className='text-meta'>{formatNoteDate(note.date)}</time>
      {note.tags.length > 0 && <span className='text-teal'>{formatNoteTags(note.tags)}</span>}
    </div>
    <h1 className={[
      'mt-4 text-[clamp(2.25rem,6vw,3.75rem)] font-medium leading-[1.05]',
      'tracking-[-0.055em] text-balance',
    ].join(' ')}>
      {note.title}
    </h1>
    <p className='mt-5 max-w-[48ch] font-sans text-xl leading-[1.6] text-copy text-pretty'>
      {note.excerpt}
    </p>
  </header>
);

export default async function NotePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<React.ReactElement> {
  const { slug } = await params;
  const note = readNoteBySlug(slug);
  if (!note) notFound();

  return (
    <div className='px-5 py-10 compact:px-10 compact:py-14'>
      <div className='mx-auto w-full max-w-[720px]'>
        <NoteHeader note={note} />
        <article className={ARTICLE_STYLE}>
          <MDXRemote
            source={note.content}
            components={mdxComponents}
            options={{
              mdxOptions: { rehypePlugins: [rehypeHighlight, rehypeSlug] },
            }}
          />
        </article>
        <Link href='/notes' className={`mt-14 inline-block ${BACK_LINK}`}>
          &larr; all notes
        </Link>
      </div>
    </div>
  );
}
