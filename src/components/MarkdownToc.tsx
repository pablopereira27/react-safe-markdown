import { extractToc } from "../toc.js";
import type { MarkdownTocProps } from "../types.js";

export function MarkdownToc({
  content,
  items,
  slugify,
  label = "Table of contents",
  className,
  renderItem,
}: MarkdownTocProps) {
  const resolvedItems =
    items ?? (content ? extractToc(content, { slugify }) : []);

  if (resolvedItems.length === 0) return null;

  return (
    <nav
      aria-label={label}
      className={className ? `rsm-toc ${className}` : "rsm-toc"}
      data-rsm="toc"
    >
      <ul className="rsm-toc-list">
        {resolvedItems.map((item) => (
          <li
            className="rsm-toc-item"
            data-depth={item.depth}
            key={item.id}
          >
            {renderItem ? (
              renderItem(item)
            ) : (
              <a className="rsm-toc-link" href={`#${item.id}`}>
                {item.text}
              </a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
