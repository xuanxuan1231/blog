/**
 * Convert Markdown / HTML-ish content into a clean plain-text string suitable
 * for meta descriptions and search engine snippets.
 */
export function markdownToText(input: string | undefined | null): string {
  if (!input) return "";

  let text = input;

  // Remove fenced code blocks and embedded scripts/styles
  text = text.replace(/```[\s\S]*?```/g, " ");
  text = text.replace(/~~~[\s\S]*?~~~/g, " ");
  text = text.replace(/<script[\s\S]*?<\/script>/gi, " ");
  text = text.replace(/<style[\s\S]*?<\/style>/gi, " ");

  // Images, wiki links, and regular Markdown links
  text = text.replace(/!\[[^\]]*\]\([^)]*\)/g, " ");
  text = text.replace(
    /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,
    (_match, target: string, alias?: string) => alias || target,
  );
  text = text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");

  // HTML tags and comments
  text = text.replace(/<!--[\s\S]*?-->/g, " ");
  text = text.replace(/<[^>]+>/g, " ");

  // Leading block-level Markdown markers on each line
  text = text.replace(/^\s{0,3}(#{1,6}|>|[-*+]\s|\d+\.\s)\s*/gm, " ");

  // Inline emphasis, strikethrough, inline code, and escapes
  text = text.replace(/(\*\*|__)(.*?)\1/g, "$2");
  text = text.replace(/(\*|_)(.*?)\1/g, "$2");
  text = text.replace(/~~(.*?)~~/g, "$1");
  text = text.replace(/`([^`]*)`/g, "$1");
  text = text.replace(/\\([\\`*_{}[\]()#+\-.!>])/g, "$1");

  // Table pipes and stray HTML entities
  text = text.replace(/\|/g, " ");
  text = text.replace(/&(?:nbsp|amp|lt|gt|quot|#39);/gi, " ");

  return text.replace(/\s+/g, " ").trim();
}

/**
 * Normalize a description and truncate it to a search-snippet friendly length.
 */
export function cleanDescription(
  input: string | undefined | null,
  maxLength = 160,
): string {
  const text = markdownToText(input);
  if (!text) return "";

  const chars = Array.from(text);
  if (chars.length <= maxLength) return text;

  return `${chars
    .slice(0, maxLength - 1)
    .join("")
    .trimEnd()}…`;
}

export function getPostDescription(post: {
  data: { title: string; summary?: string };
  body?: string;
}): string {
  const summary = cleanDescription(post.data.summary);
  if (summary) return summary;

  const excerpt = cleanDescription(post.body);
  if (excerpt) return excerpt;

  return cleanDescription(post.data.title) || "";
}

/**
 * Serialize JSON-LD safely for embedding inside a <script> tag.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
