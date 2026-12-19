import type { Root } from "mdast";
import remarkDirective from "remark-directive";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { normalizeNestedDirectives } from "./plugins/normalize-directives.js";
import {
  defaultSlugify,
  extractHeadingText,
  isTocHeading,
} from "./plugins/remark-heading-ids.js";
import type { HeadingSlugifier, TocItem } from "./types.js";

const tocParser = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkDirective);

/**
 * Extracts root-level H2 and H3 headings from a Markdown AST (no fragile regex).
 * Headings nested inside `:::details`, `:::callout`, blockquotes, or code fences are excluded.
 */
export function extractToc(
  markdown: string,
  options?: { slugify?: HeadingSlugifier },
): TocItem[] {
  const slugify = options?.slugify ?? defaultSlugify;
  const tree = tocParser.parse(normalizeNestedDirectives(markdown)) as Root;
  const items: TocItem[] = [];
  let headingIndex = 0;

  for (const child of tree.children) {
    if (!isTocHeading(child)) continue;

    headingIndex += 1;
    const text = extractHeadingText(child.children);
    items.push({
      id: slugify(text, headingIndex),
      text,
      depth: child.depth,
    });
  }

  return items;
}
