import type { ReactNode } from "react";
import { SAFE_ICON_NAME_RE } from "../plugins/remark-directives.js";
import type { IconDirectiveProps } from "../types.js";

export function createDefaultIcon(options: {
  renderIcon?: (name: string) => ReactNode;
  iconSpriteUrl?: string;
}) {
  return function DefaultIcon({ name }: IconDirectiveProps) {
    if (!name || !SAFE_ICON_NAME_RE.test(name)) return null;

    if (options.renderIcon) {
      return <>{options.renderIcon(name)}</>;
    }

    if (options.iconSpriteUrl) {
      return (
        <span aria-hidden="true" className="rsm-icon" data-rsm="icon">
          <svg
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
          >
            <use href={`${options.iconSpriteUrl}#${name}`} />
          </svg>
        </span>
      );
    }

    return (
      <span aria-hidden="true" className="rsm-icon-badge" data-rsm-icon={name}>
        [{name}]
      </span>
    );
  };
}
