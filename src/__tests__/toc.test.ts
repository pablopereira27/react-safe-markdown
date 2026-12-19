import { describe, expect, it } from "vitest";
import { extractToc } from "../toc.js";

describe("extractToc (AST-based)", () => {
  it("extracts root-level H2 and H3 headings and ignores nested or fenced headings", () => {
    const md = [
      "# Main Title (ignored)",
      "",
      "## 1. First section",
      "",
      "```md",
      "## Not a heading (inside code fence)",
      "```",
      "",
      ":::details[More info]",
      "### Nested heading inside details (ignored)",
      ":::",
      "",
      "### Subheading with :icon[check] **bold** text",
    ].join("\n");

    expect(extractToc(md)).toEqual([
      { id: "sec-1", text: "1. First section", depth: 2 },
      { id: "sec-2", text: "Subheading with bold text", depth: 3 },
    ]);
  });

  it("supports custom slugifiers", () => {
    const md = "## Architecture Trade-offs\n\n### Rollback Cost";
    const slugify = (text: string) =>
      text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    expect(extractToc(md, { slugify })).toEqual([
      { id: "architecture-trade-offs", text: "Architecture Trade-offs", depth: 2 },
      { id: "rollback-cost", text: "Rollback Cost", depth: 3 },
    ]);
  });

  it("ignores headings inside multi-level nested directives", () => {
    const md = [
      "## Visible Section",
      "",
      ":::details[Level 1]",
      ":::details[Level 2]",
      "### Hidden Deep Heading",
      ":::callout",
      "Note",
      ":::/callout",
      ":::/details",
      ":::/details",
      "",
      "## Second Visible Section",
    ].join("\n");

    expect(extractToc(md)).toEqual([
      { id: "sec-1", text: "Visible Section", depth: 2 },
      { id: "sec-2", text: "Second Visible Section", depth: 2 },
    ]);
  });
});
