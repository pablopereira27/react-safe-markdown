import type { ComponentPropsWithoutRef } from "react";
import type { ExtraProps } from "react-markdown";

export function DefaultLink({
  href,
  children,
  node: _node,
  ...props
}: ComponentPropsWithoutRef<"a"> & ExtraProps) {
  void _node;
  const isExternal = typeof href === "string" && /^https?:\/\//i.test(href);
  return (
    <a
      className="rsm-link"
      href={href}
      rel={isExternal ? "noopener noreferrer" : undefined}
      target={isExternal ? "_blank" : undefined}
      {...props}
    >
      {children}
    </a>
  );
}
