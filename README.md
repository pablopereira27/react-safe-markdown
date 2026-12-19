# react-safe-markdown

English | [Português (Brasil)](./README.pt-BR.md)

XSS-safe, React Server Components (RSC) ready Markdown renderer for React and Next.js, built on `unified`, `react-markdown`, `remark-gfm`, and `remark-directive`.

- **Zero `dangerouslySetInnerHTML`**: Markdown is parsed into an AST (`mdast`) and rendered directly as React elements. Raw HTML is escaped by default and `javascript:` URLs are neutralized.
- **RSC-compatible**: No `"use client"` directive — runs on the server in Next.js App Router (0 KB of parser code sent to the browser) and also works in standard React SPAs (Vite, Remix, Astro) or Client Components.
- **Extensible directives**: Built-in `:::callout`, `:::details[Title]` (Progressive Disclosure), and `:icon[name]`, plus full support for registering or overriding custom directives.
- **AST-based TOC (`extractToc` & `<MarkdownToc />`)**: Extracts root-level `##` and `###` headings directly from the Markdown AST (no fragile regex), synchronized 1:1 with rendered heading IDs.
- **Headless by default**: Ships without forced styling. Optionally import `react-safe-markdown/styles.css` (low-specificity `.rsm-*` selectors + `--rsm-*` CSS variables that work alongside CSS resets and remain easy to override without `!important`).

---

## Install

```bash
npm install react-safe-markdown
```

---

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

![Quick start rendered preview with default minimal stylesheet](./docs/quickstart-preview.jpg)

---

## API Reference

### 1. `<SafeMarkdown />`

Renders Markdown safely inside a `<div class="rsm-prose" data-rsm="root">` container.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `content` | `string` | *(required)* | Raw Markdown string. Raw HTML is escaped and `javascript:` links are neutralized. |
| `className` | `string` | `undefined` | Extra class name appended to `.rsm-prose`. |
| `slugify` | `(text: string, index: number) => string` | `(_, i) => "sec-" + i` | Custom ID generator for root-level `h2`/`h3` headings. Pass the same function to `MarkdownToc` / `extractToc`. |
| `directives` | `SafeMarkdownDirectives` | Built-in `callout`, `details`, `icon` | Override built-in directives or register new custom directives. Passing `undefined` disables a directive. |
| `components` | `Components` (`react-markdown`) | `DefaultLink`, `DefaultImage` | Override any standard Markdown HTML element (`a`, `img`, `p`, `h2`, `code`, etc.). |
| `renderIcon` | `(name: string) => ReactNode` | `undefined` | Shorthand renderer for `:icon[name]` (ideal for Lucide, Heroicons, etc.). Takes precedence over `iconSpriteUrl`. |
| `iconSpriteUrl` | `string` | `undefined` | Shorthand SVG sprite URL for `:icon[name]` (e.g. `"/assets/icons.svg"` renders `<use href="/assets/icons.svg#name" />`). |

<details>
<summary>Example: using all <code>&lt;SafeMarkdown /&gt;</code> props</summary>

```tsx
import { SafeMarkdown } from "react-safe-markdown";

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function CustomArticle({ markdown }: { markdown: string }) {
  return (
    <SafeMarkdown
      className="my-article"
      content={markdown}
      slugify={slugify}
      renderIcon={(name) => <span data-icon={name}>★</span>}
      directives={{
        callout: ({ children }) => <aside className="my-callout">{children}</aside>,
        warning: ({ title, children }) => (
          <div className="my-warning">
            {title && <strong>{title}</strong>}
            {children}
          </div>
        ),
      }}
      components={{
        h2: ({ children, ...props }) => (
          <h2 className="my-heading" {...props}>
            {children}
          </h2>
        ),
      }}
    />
  );
}
```

</details>

---

### 2. Built-in & Custom Directives

#### `:::callout` (container directive)
Highlights an editorial note or key takeaway. Renders `<div class="rsm-callout" data-rsm="callout">`.

```markdown
:::callout
Good technical leadership does not eliminate trade-offs — it makes them explicit.
:::
```

#### `:::details[Title]` (container directive)
Implements **Progressive Disclosure** using native `<details>` and `<summary>` (`class="rsm-details"`). Accepts full Markdown and inline `:icon[...]` inside.

```markdown
:::details[Click to expand checklist]
- :icon[check] **Constraint stated:** fits in 4 lines.
- :icon[check] **Rollback cost:** documented before shipping.
:::
```

#### `:icon[name]` (text directive)
Renders an inline icon. Only names matching `/^[a-z0-9-]+$/i` are accepted.
- With `renderIcon`: calls `renderIcon(name)`.
- With `iconSpriteUrl`: renders `<span class="rsm-icon"><svg ...><use href="${iconSpriteUrl}#${name}" /></svg></span>`.
- Without either: renders a minimal fallback badge `<span class="rsm-icon-badge">[name]</span>`.

```markdown
:icon[clock] 5 min read — :icon[check] verified
```

#### Nesting directives (N levels without counting colons)
Container directives can be nested to any depth using plain `:::` (resolved via an internal stack — LIFO) **or** optional named closings (`:::/details`, `:::/callout`) for better readability. You never need to count colons (`::::`, `:::::`), and fenced code blocks are left untouched.

```markdown
:::details[Level 1 — Architecture criteria]
High-level context before diving into details.

:::details[Level 2 — Operational checklist]
- :icon[check] **Rollback plan:** tested before cutover.
- :icon[check] **Observability:** latency and error budgets defined.

:::callout
Level 3 — Good technical leadership makes trade-offs explicit before writing code.
:::/callout
:::/details
:::/details
```

*(Plain `:::` closings work identically and can be freely mixed with `:::/name`.)*

<details>
<summary>Example: creating custom container and text directives</summary>

Any key added to `directives` becomes available in Markdown as `:::key[Optional title]` (container) or `:key[value]` (inline text), receiving `{ title, name, children, ...attributes }`:

```tsx
import { SafeMarkdown } from "react-safe-markdown";

const md = `
:::tip[Architecture note]
Prefer reversible decisions when requirements are still moving.
:::

Status: :badge[stable]
`;

export function DirectivesDemo() {
  return (
    <SafeMarkdown
      content={md}
      directives={{
        tip: ({ title, children }) => (
          <div className="tip-box">
            {title && <strong>{title}</strong>}
            {children}
          </div>
        ),
        badge: ({ name }) => <span className="pill">{name}</span>,
      }}
    />
  );
}
```

</details>

---

### 3. `<MarkdownToc />`

Plug-and-play Table of Contents component for root-level `##` and `###` headings. Returns `null` when there are no headings.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `content` | `string` | `undefined` | Raw Markdown string to extract headings from (ignored if `items` is provided). |
| `items` | `TocItem[]` | `undefined` | Pre-extracted TOC array from `extractToc()`. Avoids parsing twice if you already extracted items. |
| `slugify` | `(text: string, index: number) => string` | `(_, i) => "sec-" + i` | Custom heading ID generator; should match the one passed to `<SafeMarkdown />`. |
| `label` | `string` | `"Table of contents"` | Accessible `aria-label` on `<nav>`. |
| `className` | `string` | `undefined` | Extra class name appended to `.rsm-toc`. |
| `renderItem` | `(item: TocItem) => ReactNode` | Default `<a href="#id">` | Customizes the content inside each `<li>` while keeping the default `<nav>` and `<ul>` structure. |

<details>
<summary>Example: customizing <code>&lt;MarkdownToc /&gt;</code> with <code>items</code> and <code>renderItem</code></summary>

```tsx
import { extractToc, MarkdownToc } from "react-safe-markdown";

export function SidebarToc({ markdown }: { markdown: string }) {
  const items = extractToc(markdown);

  return (
    <MarkdownToc
      className="my-sticky-toc"
      items={items}
      label="In this article"
      renderItem={(item) => (
        <a className="my-toc-link" href={`#${item.id}`}>
          {item.depth === 3 ? `↳ ${item.text}` : item.text}
        </a>
      )}
    />
  );
}
```

</details>

---

### 4. `extractToc(markdown, options?)`

Pure AST-based helper that returns root-level `##` and `###` headings (ignoring headings inside code fences, blockquotes, `:::details`, or `:::callout`).

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `markdown` | `string` | *(required)* | Raw Markdown string. |
| `options.slugify` | `(text: string, index: number) => string` | `(_, i) => "sec-" + i` | Custom ID generator. |

**Returns:** `TocItem[]` → `{ id: string; text: string; depth: 2 | 3 }[]`

<details>
<summary>Example: building a 100% custom TOC layout</summary>

```tsx
import { extractToc, SafeMarkdown } from "react-safe-markdown";

export function CustomTocPage({ content }: { content: string }) {
  const toc = extractToc(content);

  return (
    <div className="layout">
      <SafeMarkdown content={content} />
      {toc.length > 0 && (
        <aside>
          <h3>Sections</h3>
          <ol>
            {toc.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`}>{item.text}</a>
              </li>
            ))}
          </ol>
        </aside>
      )}
    </div>
  );
}
```

</details>

---

### 5. Styling (`react-safe-markdown/styles.css`)

The library is **headless by default**. Import the optional minimal stylesheet if you want clean out-of-the-box typography and component styling:

```tsx
import "react-safe-markdown/styles.css";
```

When a `<ul>` item starts with `:icon[...]` (`- :icon[check] Item`), the bullet marker is automatically hidden via CSS `:has(> li > .rsm-icon:first-child)` with graceful fallback on older browsers.

<details>
<summary>CSS variables and overrideable <code>.rsm-*</code> classes</summary>

Customize colors and radius with CSS variables:

```css
:root {
  --rsm-fg: #18181b;
  --rsm-muted: #52525b;
  --rsm-border: #e4e4e7;
  --rsm-surface: #fafafa;
  --rsm-accent: #18181b;
  --rsm-radius: 8px;
}
```

Available classes:
- `.rsm-prose` — root article container (typography, lists, code, blockquotes)
- `.rsm-callout` — `:::callout` block
- `.rsm-details`, `.rsm-details-summary`, `.rsm-details-body` — `:::details[...]` block
- `.rsm-icon`, `.rsm-icon-badge` — `:icon[...]` wrapper and fallback badge
- `.rsm-image`, `.rsm-link` — Markdown images and links
- `.rsm-toc`, `.rsm-toc-list`, `.rsm-toc-item[data-depth="2"|"3"]`, `.rsm-toc-link` — `<MarkdownToc />`

</details>

---

### 6. Advanced Exports (Default Components, Plugins & Types)

<details>
<summary>Inspect all low-level exports for custom unified/remark pipelines</summary>

#### Default Components
- `DefaultCallout` — default renderer for `:::callout` (`{ children }`)
- `DefaultDetails` — default renderer for `:::details[Title]` (`{ title, children }`)
- `createDefaultIcon({ renderIcon?, iconSpriteUrl? })` — factory for `:icon[name]`
- `DefaultLink` — renders `<a>` with automatic `target="_blank" rel="noopener noreferrer"` for `http(s)://` URLs
- `DefaultImage` — renders `<img class="rsm-image" loading="lazy" />`

#### Remark Plugins & Helpers
- `normalizeNestedDirectives(markdown)` — O(n) stack-based pre-normalizer enabling N-level nested `:::` and optional `:::/name` closings
- `remarkHeadingIds({ slugify? })` — remark plugin assigning deterministic IDs to root-level `h2`/`h3` nodes
- `defaultSlugify(text, index)` — default slugifier (`sec-1`, `sec-2`, ...)
- `remarkSafeDirectives({ allowedDirectives })` — remark plugin transforming whitelisted directives into `rsm-<name>` HAST nodes
- `SAFE_DIRECTIVE_NAME_RE` (`/^[a-z][a-z0-9-]*$/i`) and `SAFE_ICON_NAME_RE` (`/^[a-z0-9-]+$/i`)

#### TypeScript Types
`SafeMarkdownProps`, `MarkdownTocProps`, `TocItem`, `HeadingSlugifier`, `SafeMarkdownDirectives`, `CalloutDirectiveProps`, `DetailsDirectiveProps`, `IconDirectiveProps`, `CustomDirectiveProps`.

</details>

---

## Development

```bash
npm install
npm run check   # typecheck + test + build
npm pack        # runs `prepack` (`npm run check`) and creates tarball
```
