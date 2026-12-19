import { extractToc, SafeMarkdown } from "react-safe-markdown";

const customMarkdown = `
## Architecture Guidelines

Status: :badge[stable] · :icon[shield] Zero raw HTML execution

:::tip[Prefer reversible choices]
Keep modules decoupled until traffic patterns stabilize.
:::

## Rollback Criteria

:::warning[Production cutover]
Never deploy irreversible schema changes without a shadow-write verification step.
:::
`;

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function CustomDirectivesAndTocExample() {
  const toc = extractToc(customMarkdown, { slugify });

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 240px", gap: "2rem" }}>
      <article>
        <SafeMarkdown
          content={customMarkdown}
          slugify={slugify}
          renderIcon={(name) => (
            <span aria-hidden="true" data-icon={name} style={{ marginRight: 4 }}>
              [{name}]
            </span>
          )}
          directives={{
            tip: ({ title, children }) => (
              <aside style={{ padding: "1rem", borderLeft: "3px solid #10b981", background: "#ecfdf5" }}>
                {title && <strong style={{ display: "block", marginBottom: 6 }}>{title}</strong>}
                {children}
              </aside>
            ),
            warning: ({ title, children }) => (
              <aside style={{ padding: "1rem", borderLeft: "3px solid #f59e0b", background: "#fffbeb" }}>
                {title && <strong style={{ display: "block", marginBottom: 6 }}>{title}</strong>}
                {children}
              </aside>
            ),
            badge: ({ name }) => (
              <span
                style={{
                  display: "inline-block",
                  padding: "2px 8px",
                  borderRadius: 999,
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  background: "#e0f2fe",
                  color: "#0369a1",
                }}
              >
                {name}
              </span>
            ),
          }}
        />
      </article>

      {toc.length > 0 && (
        <aside aria-label="Custom table of contents">
          <strong>Sections</strong>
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
