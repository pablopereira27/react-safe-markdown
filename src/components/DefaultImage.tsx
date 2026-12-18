import type { ComponentPropsWithoutRef } from "react";
import type { ExtraProps } from "react-markdown";

export function DefaultImage({
  alt,
  src,
  node: _node,
  ...props
}: ComponentPropsWithoutRef<"img"> & ExtraProps) {
  void _node;
  return (
    <img
      alt={alt ?? ""}
      className="rsm-image"
      loading="lazy"
      src={src}
      {...props}
    />
  );
}
