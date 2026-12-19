import type { ComponentType } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkDirective from "remark-directive";
import remarkGfm from "remark-gfm";
import { DefaultCallout } from "./components/DefaultCallout.js";
import { DefaultDetails } from "./components/DefaultDetails.js";
import { createDefaultIcon } from "./components/DefaultIcon.js";
import { DefaultImage } from "./components/DefaultImage.js";
import { DefaultLink } from "./components/DefaultLink.js";
import {
  DIRECTIVE_TAG_PREFIX,
  remarkSafeDirectives,
} from "./plugins/remark-directives.js";
import { normalizeNestedDirectives } from "./plugins/normalize-directives.js";
import { remarkHeadingIds } from "./plugins/remark-heading-ids.js";
import type { CustomDirectiveProps, SafeMarkdownProps } from "./types.js";

/**
 * XSS-safe, RSC-compatible Markdown renderer with extensible remark directives.
 * Ships headless by default; optionally import `"react-safe-markdown/styles.css"`.
 */
export function SafeMarkdown({
  content,
  className,
  slugify,
  directives,
  components,
  renderIcon,
  iconSpriteUrl,
}: SafeMarkdownProps) {
  const resolvedDirectives: Record<
    string,
    ComponentType<CustomDirectiveProps> | undefined
  > = {
    callout: DefaultCallout,
    details: DefaultDetails,
    icon: createDefaultIcon({ renderIcon, iconSpriteUrl }),
    ...directives,
  };

  const allowedDirectives = new Set<string>();
  const directiveComponents: Record<
    string,
    ComponentType<CustomDirectiveProps>
  > = {};

  for (const [name, Component] of Object.entries(resolvedDirectives)) {
    if (!Component) continue;
    allowedDirectives.add(name);
    directiveComponents[`${DIRECTIVE_TAG_PREFIX}${name}`] = Component;
  }

  const mergedComponents: Components = {
    a: DefaultLink,
    img: DefaultImage,
    ...components,
    ...(directiveComponents as unknown as Components),
  };

  const normalizedContent = normalizeNestedDirectives(content);

  return (
    <div
      className={className ? `rsm-prose ${className}` : "rsm-prose"}
      data-rsm="root"
    >
      <ReactMarkdown
        components={mergedComponents}
        remarkPlugins={[
          remarkGfm,
          remarkDirective,
          [remarkHeadingIds, { slugify }],
          [remarkSafeDirectives, { allowedDirectives }],
        ]}
      >
        {normalizedContent}
      </ReactMarkdown>
    </div>
  );
}
