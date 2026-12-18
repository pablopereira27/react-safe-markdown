import type { DetailsDirectiveProps } from "../types.js";

export function DefaultDetails({ title, children }: DetailsDirectiveProps) {
  return (
    <details className="rsm-details" data-rsm="details">
      <summary className="rsm-details-summary">{title || "Details"}</summary>
      <div className="rsm-details-body">{children}</div>
    </details>
  );
}
