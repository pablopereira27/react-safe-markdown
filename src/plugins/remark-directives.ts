import type { Root } from "mdast";
import type { ContainerDirective, TextDirective } from "mdast-util-directive";
import { visit } from "unist-util-visit";

export const SAFE_DIRECTIVE_NAME_RE = /^[a-z][a-z0-9-]*$/i;
export const SAFE_ICON_NAME_RE = /^[a-z0-9-]+$/i;

export const DIRECTIVE_TAG_PREFIX = "rsm-";

type DirectiveData = {
  directiveLabel?: boolean;
  hName?: string;
  hProperties?: Record<string, unknown>;
};

function getNodePlainText(node: { value?: unknown; children?: unknown[] }): string {
  if (typeof node.value === "string") return node.value;
  if (!Array.isArray(node.children)) return "";
  return node.children
    .map((child) =>
      getNodePlainText(child as { value?: unknown; children?: unknown[] }),
    )
    .join("");
}

export type RemarkDirectivesOptions = {
  allowedDirectives: ReadonlySet<string>;
};

/**
 * Remark plugin that transforms registered container (`:::name`) and text (`:name[...]`)
 * directives into custom HAST elements (`rsm-<name>`), keeping raw HTML disabled.
 */
export function remarkSafeDirectives({
  allowedDirectives,
}: RemarkDirectivesOptions) {
  return (tree: Root) => {
    visit(tree, (node) => {
      if (node.type === "containerDirective") {
        const directive = node as ContainerDirective;
        if (
          !SAFE_DIRECTIVE_NAME_RE.test(directive.name) ||
          !allowedDirectives.has(directive.name)
        ) {
          return;
        }

        const labelIndex = directive.children.findIndex(
          (child) =>
            (child.data as DirectiveData | undefined)?.directiveLabel === true,
        );

        let title: string | undefined;
        if (labelIndex >= 0) {
          const [labelNode] = directive.children.splice(labelIndex, 1);
          if (labelNode) {
            title = getNodePlainText(
              labelNode as { value?: unknown; children?: unknown[] },
            ).trim();
          }
        }

        const data = (directive.data ??= {}) as DirectiveData;
        data.hName = `${DIRECTIVE_TAG_PREFIX}${directive.name}`;
        data.hProperties = {
          ...(directive.attributes ?? {}),
          ...(title !== undefined ? { title } : {}),
        };
        return;
      }

      if (node.type === "textDirective") {
        const directive = node as TextDirective;
        if (
          !SAFE_DIRECTIVE_NAME_RE.test(directive.name) ||
          !allowedDirectives.has(directive.name)
        ) {
          return;
        }

        const rawValue = getNodePlainText(
          directive as { value?: unknown; children?: unknown[] },
        ).trim();

        if (directive.name === "icon") {
          if (!SAFE_ICON_NAME_RE.test(rawValue)) return;
          directive.children = [];
          const data = (directive.data ??= {}) as DirectiveData;
          data.hName = `${DIRECTIVE_TAG_PREFIX}icon`;
          data.hProperties = { name: rawValue };
          return;
        }

        const data = (directive.data ??= {}) as DirectiveData;
        data.hName = `${DIRECTIVE_TAG_PREFIX}${directive.name}`;
        data.hProperties = {
          ...(directive.attributes ?? {}),
          ...(rawValue ? { name: rawValue } : {}),
        };
      }
    });
  };
}
