import { afterEach, describe, expect, test as it, vi } from "vitest";
import { createTest } from "../testing/convex";
import { connectAgent } from "../testing/mcp";
import { api, internal } from "./_generated/api";

const INLINE_ICON = "data:image/svg+xml,%3Csvg%2F%3E";

function page(html: string) {
  return () => new Response(html, { headers: { "content-type": "text/html" } });
}

function image() {
  return new Response("png", { headers: { "content-type": "image/png" } });
}

function redirectTo(location: string) {
  return () => new Response(null, { status: 302, headers: { location } });
}

function serve(pages: Record<string, () => Response>) {
  const fetched: string[] = [];
  vi.stubGlobal("fetch", (url: string) => {
    fetched.push(url);
    return Promise.resolve(
      pages[url]?.() ?? new Response(null, { status: 404 })
    );
  });
  return fetched;
}

function setUp() {
  vi.useFakeTimers();
  const t = createTest();
  const ada = t.withIdentity({ subject: "ada" });
  return {
    t,
    ada,
    settle: () => t.finishAllScheduledFunctions(vi.runAllTimers),
    icons: async () => {
      const bookmarks = await ada.query(api.bookmarks.list, {});
      return Object.fromEntries(
        bookmarks.map(({ url, faviconUrl }) => [url, faviconUrl])
      );
    },
  };
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("icons of links an agent saved", () => {
  it("come from the registered domain's home page, never from the link", async () => {
    const { t, settle, icons } = setUp();
    const fetched = serve({
      "https://adminjs.co/": page('<link rel="icon" href="/icon.png">'),
    });
    const agent = await connectAgent(t, "ada");

    await agent.ok("add_bookmarks", {
      bookmarks: [
        { url: "https://docs.adminjs.co/basics?d=secret", title: "Actions" },
        { url: "https://secret.adminjs.co/", title: "Secret" },
      ],
    });
    await agent.ok("add_bookmark", { url: "https://adminjs.co/pricing" });
    await settle();

    expect(fetched).toEqual(["https://adminjs.co/", "https://adminjs.co/"]);
    expect(await icons()).toEqual({
      "https://docs.adminjs.co/basics?d=secret": "https://adminjs.co/icon.png",
      "https://secret.adminjs.co/": "https://adminjs.co/icon.png",
      "https://adminjs.co/pricing": "https://adminjs.co/icon.png",
    });
  });

  it("stay empty where the host itself could carry data: shared hosting, raw addresses, unknown endings", async () => {
    const { t, settle, icons } = setUp();
    const fetched = serve({});
    const agent = await connectAgent(t, "ada");

    await agent.ok("add_bookmarks", {
      bookmarks: [
        { url: "https://secret.vercel.app/" },
        { url: "https://secret.duckdns.org/" },
        { url: "https://93.184.216.34/" },
        { url: "https://secret.notatld/" },
      ],
    });
    await settle();

    expect(fetched).toEqual([]);
    expect(new Set(Object.values(await icons()))).toEqual(new Set([undefined]));
  });

  it("follow the link when an agent changes it, and come back on undo", async () => {
    const { t, ada, settle, icons } = setUp();
    serve({
      "https://old.example.com/": page('<link rel="icon" href="/old.png">'),
      "https://example.org/": page('<link rel="icon" href="/new.png">'),
    });
    const agent = await connectAgent(t, "ada");
    const bookmarkId = await ada.mutation(api.bookmarks.add, {
      url: "https://old.example.com",
      title: "Old",
    });
    await settle();

    const { changeId } = await agent.ok("update_bookmark", {
      bookmarkId,
      url: "https://docs.example.org/",
    });
    await settle();
    expect(await icons()).toEqual({
      "https://docs.example.org/": "https://example.org/new.png",
    });

    await agent.ok("undo_change", { changeId });
    expect(await icons()).toEqual({
      "https://old.example.com/": "https://old.example.com/old.png",
    });
  });
});

describe("icons of links the user saved", () => {
  it("are the site's own when the page redirects to a sign-in page elsewhere", async () => {
    const { ada, settle, icons } = setUp();
    serve({
      "https://drive.example.com/home": redirectTo(
        "https://accounts.example.com/signin"
      ),
      "https://accounts.example.com/signin": page("<title>Sign in</title>"),
      "https://drive.example.com/favicon.ico": image,
    });

    await ada.mutation(api.bookmarks.add, {
      url: "https://drive.example.com/home",
      title: "Drive",
    });
    await settle();

    expect(await icons()).toEqual({
      "https://drive.example.com/home": "https://drive.example.com/favicon.ico",
    });
  });

  it("follow a site that moved when the old address has no icon left", async () => {
    const { ada, settle, icons } = setUp();
    serve({
      "https://old.example.com/": redirectTo("https://new.example.org/"),
      "https://new.example.org/": page('<link rel="icon" href="/new.png">'),
    });

    await ada.mutation(api.bookmarks.add, {
      url: "https://old.example.com/",
      title: "Moved",
    });
    await settle();

    expect(await icons()).toEqual({
      "https://old.example.com/": "https://new.example.org/new.png",
    });
  });

  it("are the ones the browser showed, when it sent one, without a fetch", async () => {
    const { ada, settle, icons } = setUp();
    const fetched = serve({});
    const url = "https://claude.example.com/artifact/1";

    const bookmarkId = await ada.mutation(api.bookmarks.add, {
      url,
      title: "Solar system",
      faviconUrl: INLINE_ICON,
    });
    await settle();
    expect(fetched).toEqual([]);
    expect(await icons()).toEqual({ [url]: INLINE_ICON });

    await ada.mutation(api.bookmarks.update, {
      bookmarkId,
      faviconUrl: "https://claude.example.com/icon.png",
    });
    expect(await icons()).toEqual({
      [url]: "https://claude.example.com/icon.png",
    });
  });

  it("ignore anything from the browser that isn't an image address", async () => {
    const { ada, settle, icons } = setUp();
    serve({
      "https://example.com/": page('<link rel="icon" href="/icon.png">'),
    });

    await ada.mutation(api.bookmarks.add, {
      url: "https://example.com/",
      title: "Example",
      faviconUrl: "data:text/html,<script>alert(1)</script>",
    });
    await settle();

    expect(await icons()).toEqual({
      "https://example.com/": "https://example.com/icon.png",
    });
  });
});

describe("refetchIcons", () => {
  it("fills in missing icons and replaces fetched ones, leaving inline ones alone", async () => {
    const { t, settle, icons } = setUp();
    serve({
      "https://example.com/": page('<link rel="icon" href="/icon.png">'),
    });
    await t.run(async (ctx) => {
      const saved = { userId: "ada", title: "Saved" };
      await ctx.db.insert("bookmarks", {
        ...saved,
        url: "https://docs.example.com/a",
        urlFromAgent: true,
      });
      await ctx.db.insert("bookmarks", {
        ...saved,
        url: "https://example.com/",
        faviconUrl: "https://example.com/gone.ico",
      });
      await ctx.db.insert("bookmarks", {
        ...saved,
        url: "https://example.com/b",
        faviconUrl: INLINE_ICON,
      });
    });

    await t.mutation(internal.migrations.refetchIcons, {});
    await settle();

    expect(await icons()).toEqual({
      "https://docs.example.com/a": "https://example.com/icon.png",
      "https://example.com/": "https://example.com/icon.png",
      "https://example.com/b": INLINE_ICON,
    });
  });
});
