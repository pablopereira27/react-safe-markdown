import { describe, expect, it } from "vitest";
import { normalizeNestedDirectives } from "../plugins/normalize-directives.js";

describe("normalizeNestedDirectives", () => {
  it("normalizes 3 levels of nested directives using plain ::: closings", () => {
    const input = [
      ":::details[Level 1]",
      ":::details[Level 2]",
      ":::callout",
      "Deep content",
      ":::",
      ":::",
      ":::",
    ].join("\n");

    expect(normalizeNestedDirectives(input)).toBe(
      [
        ":::::details[Level 1]",
        "::::details[Level 2]",
        ":::callout",
        "Deep content",
        ":::",
        "::::",
        ":::::",
      ].join("\n"),
    );
  });

  it("supports optional named closings (:::/name) and mixed closings", () => {
    const input = [
      ":::details[Outer]",
      ":::details[Middle]",
      ":::callout",
      "Hello",
      ":::/callout",
      ":::",
      ":::/details",
    ].join("\n");

    expect(normalizeNestedDirectives(input)).toBe(
      [
        ":::::details[Outer]",
        "::::details[Middle]",
        ":::callout",
        "Hello",
        ":::",
        "::::",
        ":::::",
      ].join("\n"),
    );
  });

  it("ignores ::: markers inside fenced code blocks", () => {
    const input = [
      "```markdown",
      ":::details[Example]",
      ":::callout",
      "Code sample",
      ":::/callout",
      ":::/details",
      "```",
    ].join("\n");

    expect(normalizeNestedDirectives(input)).toBe(input);
  });
});
