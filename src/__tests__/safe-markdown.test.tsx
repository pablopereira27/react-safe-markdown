import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MarkdownToc } from "../components/MarkdownToc.js";
import { SafeMarkdown } from "../SafeMarkdown.js";

describe("SafeMarkdown", () => {
  it("renders built-in callout, details, and icon directives safely", () => {
    const md = [
      "## Overview",
      "",
      ":::callout",
      "Important note with **bold**.",
      ":::",
      "",
      ":::details[Checklist]",
      "- :icon[check] Ready",
      ":::",
    ].join("\n");

    const html = renderToStaticMarkup(
      <SafeMarkdown content={md} iconSpriteUrl="/assets/icons.svg" />,
    );

    expect(html).toContain('<h2 id="sec-1">Overview</h2>');
    expect(html).toContain('class="rsm-callout"');
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain('<details class="rsm-details" data-rsm="details">');
    expect(html).toContain('<summary class="rsm-details-summary">Checklist</summary>');
    expect(html).toContain('<use href="/assets/icons.svg#check"></use>');
  });

  it("neutralizes raw HTML and javascript: URLs (XSS protection)", () => {
    const malicious = [
      '<script>alert("xss")</script>',
      '<img src="x" onerror="alert(1)" />',
      "[click me](javascript:alert(1))",
    ].join("\n\n");

    const html = renderToStaticMarkup(<SafeMarkdown content={malicious} />);

    expect(html).not.toContain("<script");
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("&lt;img");
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain('node="');
  });

  it("allows custom directives and custom icon renderers", () => {
    const md = [
      ":::tip[Pro tip]",
      "Keep components pure for RSC.",
      ":::",
      "",
      ":icon[rocket] Ship it",
    ].join("\n");

    const html = renderToStaticMarkup(
      <SafeMarkdown
        content={md}
        directives={{
          tip: ({ title, children }) => (
            <aside data-tip={title}>{children}</aside>
          ),
        }}
        renderIcon={(name) => <i data-custom-icon={name} />}
      />,
    );

    expect(html).toContain('<aside data-tip="Pro tip">');
    expect(html).toContain('<i data-custom-icon="rocket"></i>');
  });

  it("renders MarkdownToc with default layout and returns empty when there are no headings", () => {
    const md = "## Intro\n\n### Details";
    const html = renderToStaticMarkup(
      <MarkdownToc content={md} label="On this page" />,
    );

    expect(html).toContain('aria-label="On this page"');
    expect(html).toContain('data-depth="2"');
    expect(html).toContain('href="#sec-1"');
    expect(html).toContain('data-depth="3"');
    expect(html).toContain('href="#sec-2"');

    const empty = renderToStaticMarkup(<MarkdownToc content="Just a paragraph." />);
    expect(empty).toBe("");
  });

  it("renders 3-level nested directives with plain ::: and named :::/name closings", () => {
    const md = [
      ":::details[Level 1]",
      "Intro 1",
      "",
      ":::details[Level 2]",
      "- :icon[check] Nested item",
      "",
      ":::callout",
      "Deep callout",
      ":::/callout",
      ":::/details",
      ":::/details",
    ].join("\n");

    const html = renderToStaticMarkup(
      <SafeMarkdown content={md} iconSpriteUrl="/assets/icons.svg" />,
    );

    expect(html).toContain('<summary class="rsm-details-summary">Level 1</summary>');
    expect(html).toContain('<summary class="rsm-details-summary">Level 2</summary>');
    expect(html).toContain('<div class="rsm-callout" data-rsm="callout"><p>Deep callout</p></div>');
    expect(html).toContain('<use href="/assets/icons.svg#check"></use>');
    expect(html).not.toContain(":::");
  });
});
