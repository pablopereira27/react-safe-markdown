import { SafeMarkdown } from "react-safe-markdown";
import "react-safe-markdown/styles.css";

const nestedMarkdown = `
## 1. Three-level nesting with named closings (:::/name)

:::details[Level 1 — Architecture review]
High-level context before expanding operational details.

:::details[Level 2 — Cutover checklist]
- :icon[check] **Observability:** baseline metrics captured before rollout.
- :icon[check] **Rollback:** automated trigger agreed in advance.

:::callout
Level 3 — Explicit rollback criteria turn high-risk cutovers into routine releases.
:::/callout
:::/details
:::/details

## 2. Same nesting with plain ::: closings

:::details[Outer block]
:::details[Inner block]
:::callout
Plain \`:::\` closes the most recently opened directive (LIFO stack) — no colon counting needed.
:::
:::
:::

## 3. Directives inside fenced code blocks remain untouched

\`\`\`markdown
:::details[Literal example]
:::callout
This stays as raw Markdown code.
:::/callout
:::/details
\`\`\`
`;

export function NestedDirectivesExample() {
  return (
    <article style={{ maxWidth: 760, margin: "0 auto" }}>
      <SafeMarkdown
        content={nestedMarkdown}
        iconSpriteUrl="/assets/icons.svg"
      />
    </article>
  );
}
