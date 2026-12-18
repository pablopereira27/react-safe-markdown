# react-safe-markdown

XSS-safe, React Server Components (RSC) ready Markdown renderer for React and Next.js, built on `unified` / `react-markdown` / `remark-gfm` / `remark-directive`.

- **Zero `dangerouslySetInnerHTML`**: Markdown is parsed into an AST (`mdast`) and rendered directly as React elements. Raw HTML is escaped by default and `javascript:` URLs are neutralized.
- **RSC-compatible**: No `"use client"` directive — runs on the server in Next.js App Router with 0 KB of parser code sent to the browser, and also works inside Client Components.
- **Extensible directives**: Built-in `:::callout`, `:::details[Title]` (Progressive Disclosure), and `:icon[name]`, plus support for registering or overriding any custom directive.
- **AST-based TOC (`extractToc`)**: Extracts root-level `##` and `###` headings directly from the Markdown AST (no fragile regex), synchronized 1:1 with rendered heading IDs.
- **Headless by default**: Ships without forced styling. Optionally import `react-safe-markdown/styles.css` (low-specificity `.rsm-*` selectors + `--rsm-*` CSS variables that work alongside CSS resets and remain easy to override without `!important`).

## Install

```bash
npm install react-safe-markdown
```

## Quick start

```tsx
import { SafeMarkdown, MarkdownToc } from "react-safe-markdown";
// Optional minimal styling:
import "react-safe-markdown/styles.css";

const content = `
## 1. Separate criteria from solutions

:::callout
Good technical leadership makes trade-offs explicit.
:::

:::details[Pre-meeting checklist]
- :icon[check] Primary constraint fits in 4 lines
- :icon[check] Two real options with rollback costs
:::
`;

export function ArticlePage() {
  return (
    <>
      <MarkdownToc content={content} label="On this page" />
      <article>
        <SafeMarkdown content={content} iconSpriteUrl="/assets/icons.svg" />
      </article>
    </>
  );
}
```

## Custom TOC layout

Use `renderItem` on `MarkdownToc` to customize links, or call `extractToc(content)` directly to build your own markup:

```tsx
import { extractToc, SafeMarkdown } from "react-safe-markdown";

const toc = extractToc(content);
// [{ id: "sec-1", text: "1. Separate criteria from solutions", depth: 2 }]
```

## Custom directives & icon libraries

```tsx
import { SafeMarkdown } from "react-safe-markdown";

<SafeMarkdown
  content={markdown}
  renderIcon={(name) => <MyIcon name={name} />}
  directives={{
    warning: ({ title, children }) => (
      <div className="my-warning">
        <strong>{title}</strong>
        {children}
      </div>
    ),
  }}
/>;
```

## Development

```bash
npm install
npm run typecheck
npm test
npm run build
```
