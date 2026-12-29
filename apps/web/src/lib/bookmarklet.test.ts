import { describe, expect, test as it } from "bun:test";
import { bookmarkletHref } from "./bookmarklet";

const SAVED_PAGE =
  "https://schnellbuch.app/add?url=https%3A%2F%2Fexample.com%2Fa%3Fb%3D1&title=A%20%26%20B";

function addPageOpenedFrom(iconLink: { href: string } | null) {
  const opened: string[] = [];
  const page = {
    location: { href: "https://example.com/a?b=1" },
    document: { title: "A & B", querySelector: () => iconLink },
    window: { open: (url: string) => opened.push(url) },
    encodeURIComponent,
  };
  const body = decodeURIComponent(
    bookmarkletHref("https://schnellbuch.app").replace("javascript:", "")
  );
  new Function(...Object.keys(page), body)(...Object.values(page));
  return opened;
}

describe("bookmarkletHref", () => {
  it("opens the add page with the current page's URL, title and icon", () => {
    expect(addPageOpenedFrom({ href: "data:image/svg+xml,<svg/>" })).toEqual([
      `${SAVED_PAGE}&icon=data%3Aimage%2Fsvg%2Bxml%2C%3Csvg%2F%3E`,
    ]);
  });

  it("leaves out an icon that is missing or too long for a link", () => {
    const longIcon = { href: `data:image/png;base64,${"A".repeat(5000)}` };

    expect(addPageOpenedFrom(null)).toEqual([SAVED_PAGE]);
    expect(addPageOpenedFrom(longIcon)).toEqual([SAVED_PAGE]);
  });
});
