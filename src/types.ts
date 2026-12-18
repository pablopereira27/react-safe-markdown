import type { ComponentType, ReactNode } from "react";
import type { Components } from "react-markdown";

export type TocItem = {
  id: string;
  text: string;
  depth: 2 | 3;
};

export type HeadingSlugifier = (text: string, index: number) => string;

export type MarkdownTocProps = {
  /** Raw Markdown string to extract headings from (ignored if `items` is provided). */
  content?: string;
  /** Pre-extracted TOC items from `extractToc()`. */
  items?: TocItem[];
  /** Custom heading ID generator; must match the one passed to `SafeMarkdown`. */
  slugify?: HeadingSlugifier;
  /** Accessible `<nav>` label (defaults to `"Table of contents"`). */
  label?: string;
  /** Optional extra class name appended to `.rsm-toc`. */
  className?: string;
  /** Custom item renderer inside each `<li>` while keeping the default `<nav>` structure. */
  renderItem?: (item: TocItem) => ReactNode;
};

export type CalloutDirectiveProps = {
  children?: ReactNode;
};

export type DetailsDirectiveProps = {
  title?: string;
  children?: ReactNode;
};

export type IconDirectiveProps = {
  name?: string;
};

export type CustomDirectiveProps = {
  title?: string;
  name?: string;
  children?: ReactNode;
  [key: string]: unknown;
};

export type SafeMarkdownDirectives = {
  callout?: ComponentType<CalloutDirectiveProps>;
  details?: ComponentType<DetailsDirectiveProps>;
  icon?: ComponentType<IconDirectiveProps>;
  [directiveName: string]: ComponentType<CustomDirectiveProps> | undefined;
};

export type SafeMarkdownProps = {
  /** Raw Markdown string (raw HTML is escaped by default). */
  content: string;
  /** Optional extra class name appended to `.rsm-prose`. */
  className?: string;
  /** Custom heading ID generator; defaults to `sec-1`, `sec-2`, ... */
  slugify?: HeadingSlugifier;
  /** Override built-in directives (`callout`, `details`, `icon`) or register new ones. */
  directives?: SafeMarkdownDirectives;
  /** Override standard Markdown HTML elements (`a`, `img`, `p`, `h2`, etc.). */
  components?: Components;
  /** Shorthand to render `:icon[name]` without replacing the whole directive component. */
  renderIcon?: (name: string) => ReactNode;
  /** Shorthand SVG sprite path for `:icon[name]` (e.g. `"/assets/icons.svg"`). */
  iconSpriteUrl?: string;
};
