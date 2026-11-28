import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { FORMATS, isFormat, type Recommendation } from "@/app/shelf/recommendation";
import { SHELF_CONTENT_DIRECTORY } from "@/app/shelf/recommendations";
import { formatDate, slugify } from "./new-post";

/** What Marcelo types when he adds a Recommendation; the rest is filled in for him. */
export type RecommendationFields = Pick<
  Recommendation,
  "title" | "authors" | "format" | "link" | "noteSlug"
>;

const PLACEHOLDER_TAKEAWAY =
  "TODO: a few sentences on why this is worth someone's time.";

/** A JSON string or list of strings is also a valid YAML flow scalar or sequence. */
const quote = (value: string | string[]): string => JSON.stringify(value);

const generateFile = (fields: RecommendationFields, added: string): string => {
  const lines = [
    "---",
    `title: ${quote(fields.title)}`,
    `authors: ${quote(fields.authors)}`,
    `format: ${quote(fields.format)}`,
    `link: ${quote(fields.link)}`,
    `added: ${quote(added)}`,
    ...(fields.noteSlug === undefined ? [] : [`note: ${quote(fields.noteSlug)}`]),
    "---",
    PLACEHOLDER_TAKEAWAY,
    "",
  ];
  return lines.join("\n");
};

/**
 * Writes a new Recommendation file, added today, with a placeholder Takeaway to rewrite.
 *
 * Args:
 *   fields: The title, authors, Format, link and optional Note slug to write.
 *   contentDirectory: Folder to write into; defaults to the site's shelf folder.
 *
 * Returns:
 *   The path of the file written.
 *
 * Raises:
 *   Error: The title has no letters or digits to build a filename from, or a Recommendation
 *     with the same slug already exists.
 */
export function createRecommendation(
  fields: RecommendationFields,
  contentDirectory: string = SHELF_CONTENT_DIRECTORY
): string {
  const slug = slugify(fields.title);
  if (!slug) {
    throw new Error(
      `Title "${fields.title}" contains no letters or digits to build a filename from`
    );
  }

  const filepath = join(contentDirectory, `${slug}.md`);
  if (existsSync(filepath)) {
    throw new Error(`Recommendation already exists at ${filepath}`);
  }

  writeFileSync(filepath, generateFile(fields, formatDate(new Date())));
  return filepath;
}

const USAGE = `Usage: pnpm new-recommendation --title <title> --author <name> [--author <name>...]
  --format <${FORMATS.join("|")}> --link <url> [--note <note-slug>]`;

const requireFlag = (value: string | undefined, flag: string): string => {
  if (value === undefined || value.trim() === "") throw new Error(`Missing ${flag}`);
  return value;
};

const requireAuthors = (authors: string[] | undefined): string[] => {
  if (authors === undefined || authors.length === 0) throw new Error("Missing --author");
  return authors;
};

/**
 * Turns the command-line flags into the fields of a new Recommendation.
 *
 * Args:
 *   commandLine: The arguments after the script name, such as `--title "A Talk" --format talk`.
 *
 * Returns:
 *   The fields to write, with `noteSlug` only when `--note` was given.
 *
 * Raises:
 *   Error: A flag is unknown, a required flag is missing, or `--format` names no Format.
 */
export function parseRecommendationArguments(commandLine: string[]): RecommendationFields {
  const { values } = parseArgs({
    args: commandLine,
    strict: true,
    options: {
      title: { type: "string" },
      author: { type: "string", multiple: true },
      format: { type: "string" },
      link: { type: "string" },
      note: { type: "string" },
    },
  });
  const format = requireFlag(values.format, "--format");
  if (!isFormat(format)) {
    throw new Error(`--format must be one of ${FORMATS.join(", ")}; got "${format}"`);
  }
  return {
    title: requireFlag(values.title, "--title"),
    authors: requireAuthors(values.author),
    format,
    link: requireFlag(values.link, "--link"),
    ...(values.note === undefined ? {} : { noteSlug: values.note }),
  };
}

function runCli(): void {
  try {
    const fields = parseRecommendationArguments(process.argv.slice(2));
    console.log(`Created: ${createRecommendation(fields)}`);
  } catch (error) {
    console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
    console.error(USAGE);
    process.exit(1);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runCli();
}
