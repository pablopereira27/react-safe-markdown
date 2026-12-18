import type { CalloutDirectiveProps } from "../types.js";

export function DefaultCallout({ children }: CalloutDirectiveProps) {
  return (
    <div className="rsm-callout" data-rsm="callout">
      {children}
    </div>
  );
}
