import { describe, expect, test as it } from "vitest";
import { parsePageMetadata } from "./page";

describe("parsePageMetadata", () => {
  it("reads the title and resolves a relative icon", () => {
    const html = `<html><head>
      <title>  Bun &amp; friends
      </title>
      <link rel="shortcut icon" href="/static/icon.png">
    </head></html>`;

    expect(parsePageMetadata(html, "https://bun.sh/docs")).toEqual({
      title: "Bun & friends",
      faviconUrl: "https://bun.sh/static/icon.png",
    });
  });

  it("falls back to the Open Graph title and the site's favicon.ico", () => {
    const html = `<meta property='og:title' content='It&#39;s here'>`;

    expect(parsePageMetadata(html, "https://example.com/post")).toEqual({
      title: "It's here",
      faviconUrl: "https://example.com/favicon.ico",
    });
  });

  it("keeps an inline SVG icon whole, including the tags inside it", () => {
    const svg =
      "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'><circle r='13' fill='%23b8232f'/></svg>";

    expect(
      parsePageMetadata(
        `<link rel="icon" href="${svg}"><title>Red dot</title>`,
        "https://dot.example.com/"
      )
    ).toEqual({ title: "Red dot", faviconUrl: svg });
  });

  it("skips icons drawn for dark mode, broken ones and oversized inline ones", () => {
    const html = `
      <link rel="icon" href="/dark.svg" media="(prefers-color-scheme: dark)">
      <link rel="icon" href="https://[broken">
      <link rel="icon" href="data:image/png;base64,${"A".repeat(5000)}">
      <link rel="icon" href="/light.svg" media="(prefers-color-scheme: light)">`;

    expect(parsePageMetadata(html, "https://example.com/").faviconUrl).toBe(
      "https://example.com/light.svg"
    );
  });
});
