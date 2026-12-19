# Examples

Standalone usage examples for [`react-safe-markdown`](../README.md).
This folder lives only in the Git repository and is excluded from the published npm package via `"files"` in `package.json`.

- [`01-basic-usage.tsx`](./01-basic-usage.tsx) — General usage with `<MarkdownToc />`, `<SafeMarkdown />`, optional `styles.css`, and SVG sprite icons.
- [`02-custom-directives-and-toc.tsx`](./02-custom-directives-and-toc.tsx) — Custom directives (`:::tip`, `:::warning`, `:badge[...]`), custom `renderIcon`, custom `slugify`, and a custom TOC layout using `extractToc()`.
- [`03-nested-directives.tsx`](./03-nested-directives.tsx) — 3-level nested directives (`details` → `details` → `callout`) using both plain `:::` and named `:::/name` closings, plus literal `:::` inside fenced code blocks.
