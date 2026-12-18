import type { Heading, PhrasingContent, Root } from "mdast";
import type { HeadingSlugifier } from "../types.js";

export const defaultSlugify: HeadingSlugifier = (_text, index) =>
  `sec-${index}`;

export function extractHeadingText(nodes: PhrasingContent[]): string {
  const parts: string[] = [];

  for (const node of nodes) {
    if ("value" in node && typeof node.value === "string") {
      parts.push(node.value);
      continue;
    }
    if (node.type === "textDirective") {
      continue;
    }
    if ("children" in node && Array.isArray(node.children)) {
      parts.push(extractHeadingText(node.children as PhrasingContent[]));
    }
  }

  return parts.join("").replace(/\s+/g, " ").trim();
}

export function isTocHeading(node: { type: string; depth?: number }): node is Heading & {
  depth: 2 | 3;
} {
  return node.type === "heading" && (node.depth === 2 || node.depth === 3);
}

/**
 * Remark plugin that assigns deterministic IDs to root-level H2 and H3 headings,
 * matching `extractToc()` 1:1.
 */
export function remarkHeadingIds(options?: { slugify?: HeadingSlugifier }) {
  const slugify = options?.slugify ?? defaultSlugify;

  return (tree: Root) => {
    let headingIndex = 0;

    for (const child of tree.children) {
      if (!isTocHeading(child)) continue;

      headingIndex += 1;
      const text = extractHeadingText(child.children);
      const id = slugify(text, headingIndex);

      const data = (child.data ??= {});
      const hProperties =
        (data as { hProperties?: Record<string, unknown> }).hProperties ?? {};
      (data as { hProperties?: Record<string, unknown> }).hProperties = {
        ...hProperties,
        id,
      };
    }
  };
}
