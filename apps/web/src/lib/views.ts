import { normalizeUrl } from "@schnellbuch/backend/url";

const WWW_PREFIX = /^www\./u;

export type SortOrder = "name" | "saved";

export function bookmarksIn<Bookmark extends { folderId?: string }>(
  bookmarks: Bookmark[],
  folderId: string | undefined
) {
  return bookmarks.filter((bookmark) => bookmark.folderId === folderId);
}

export function displayHost(url: string) {
  return URL.parse(url)?.hostname.replace(WWW_PREFIX, "") ?? url;
}

// The bookmark already saved under this link, the way the backend would
// store it. Imports and agents skip such links; so does saving by hand.
export function findSaved<Bookmark extends { url: string }>(
  bookmarks: Bookmark[],
  url: string
) {
  let normalized: string;
  try {
    normalized = normalizeUrl(url);
  } catch {
    return;
  }
  return bookmarks.find((bookmark) => bookmark.url === normalized);
}

export function itemCountLabel(count: number) {
  return count === 1 ? "1 item" : `${count} items`;
}

// Every tag on a bookmark, with how many bookmarks carry it, by name.
export function tagsInUse(bookmarks: { tags?: string[] }[]) {
  const counts = new Map<string, number>();
  for (const tag of bookmarks.flatMap((bookmark) => bookmark.tags ?? [])) {
    counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return Array.from(counts, ([tag, count]) => ({ tag, count })).toSorted(
    (first, second) =>
      first.tag.localeCompare(second.tag, undefined, { sensitivity: "base" })
  );
}

// Bookmarks come newest first; "name" sorts them by title instead.
export function sortBookmarks<Bookmark extends { title: string }>(
  bookmarks: Bookmark[],
  order: SortOrder
) {
  return order === "name"
    ? bookmarks.toSorted((first, second) =>
        first.title.localeCompare(second.title, undefined, {
          numeric: true,
          sensitivity: "base",
        })
      )
    : bookmarks;
}
