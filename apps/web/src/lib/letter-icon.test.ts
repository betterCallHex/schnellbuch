import { describe, expect, test as it } from "bun:test";
import { letterIcon } from "./letter-icon";

describe("letterIcon", () => {
  it("shows the title's first letter, skipping punctuation and emoji", () => {
    const url = "https://example.com/";

    expect(letterIcon({ title: "twentyhq/twenty", url }).letter).toBe("T");
    expect(letterIcon({ title: "🧵 “élan”", url }).letter).toBe("É");
    expect(letterIcon({ title: "→", url }).letter).toBe("E");
  });

  it("gives one site one colour, and other sites others", () => {
    const colorOf = (url: string) => letterIcon({ title: "Docs", url }).color;

    expect(colorOf("https://www.payloadcms.com/a")).toBe(
      colorOf("https://payloadcms.com/b")
    );
    expect(
      new Set(
        ["activeadmin.info", "payloadcms.com", "directus.io", "refine.dev"].map(
          (host) => colorOf(`https://${host}/`)
        )
      ).size
    ).toBeGreaterThan(2);
  });
});
