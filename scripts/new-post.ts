import { writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { NOTES_CONTENT_DIRECTORY } from "@/app/notes/notes";

interface NoteFrontmatter {
  title: string;
  date: string;
  excerpt: string;
  tags: string[];
}

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

/** A JSON string or list of strings is also a valid YAML flow scalar or sequence. */
export const quote = (value: string | string[]): string => JSON.stringify(value);

/**
 * Builds the frontmatter block that opens a new note file.
 *
 * Args:
 *   frontmatter: The title, date, excerpt and tags to write.
 *
 * Returns:
 *   The YAML frontmatter between `---` fences, followed by a blank line for the body.
 */
export function generateFrontmatter(frontmatter: NoteFrontmatter): string {
  return `---
title: ${quote(frontmatter.title)}
date: ${quote(frontmatter.date)}
excerpt: ${quote(frontmatter.excerpt)}
tags: ${quote(frontmatter.tags)}
---

`;
}

/**
 * Writes a new note file for Marcelo, dated today, with an empty excerpt and no tags.
 *
 * Args:
 *   title: The note's title; its slug becomes the filename.
 *   contentDirectory: Folder to write into; defaults to the site's notes folder.
 *
 * Returns:
 *   The path of the file written.
 *
 * Raises:
 *   Error: The title has no letters or digits to build a filename from, or a note with the same
 *     slug already exists.
 */
export function createNote(
  title: string,
  contentDirectory: string = NOTES_CONTENT_DIRECTORY
): string {
  const slug = slugify(title);

  if (!slug) {
    throw new Error(`Title "${title}" contains no letters or digits to build a filename from`);
  }

  const filename = `${slug}.mdx`;
  const filepath = join(contentDirectory, filename);

  if (existsSync(filepath)) {
    throw new Error(`Note already exists at ${filepath}`);
  }

  const frontmatter: NoteFrontmatter = {
    title,
    date: formatDate(new Date()),
    excerpt: "",
    tags: [],
  };

  writeFileSync(filepath, generateFrontmatter(frontmatter));
  return filepath;
}

function runCli(): void {
  const title = process.argv.slice(2).join(" ");

  if (!title) {
    console.error("Usage: pnpm new-post <title>");
    console.error('Example: pnpm new-post "My New Note"');
    process.exit(1);
  }

  try {
    console.log(`Created: ${createNote(title)}`);
  } catch (error) {
    console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runCli();
}
