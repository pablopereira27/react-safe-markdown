import { MarkdownToc, SafeMarkdown } from "react-safe-markdown";
import "react-safe-markdown/styles.css";

const articleMarkdown = `
## 1. Separate criteria from solutions

Before comparing tools or diagrams, align in four lines on which constraint cannot break.

- **Reversibility:** how expensive is it to roll back in 6 months?
- **Operational risk:** what fails first under load?

:::callout
Good technical leadership does not eliminate trade-offs — it makes them explicit.
:::

## 2. Pre-meeting checklist

:::details[Open quick checklist]
- :icon[check] Primary constraint fits in 4 lines
- :icon[check] Two real options with rollback costs
- :icon[check] Clear recommendation stated upfront
:::
`;

export function BasicArticleExample() {
  return (
    <div style={{ display: "grid", gap: "2rem", maxWidth: 820, margin: "0 auto" }}>
      <MarkdownToc content={articleMarkdown} label="On this page" />

      <article>
        <SafeMarkdown
          content={articleMarkdown}
          iconSpriteUrl="/assets/icons.svg"
        />
      </article>
    </div>
  );
}
