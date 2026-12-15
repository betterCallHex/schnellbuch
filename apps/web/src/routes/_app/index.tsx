import type { Id } from "@schnellbuch/backend/data-model";
import { createFileRoute, Link } from "@tanstack/react-router";
import { cn } from "cn";
import { type ReactNode, useEffect } from "react";
import * as z from "zod";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { type Column, ColumnView } from "@/components/column-view";
import {
  FinderGrid,
  type GridItem,
  gridItemKey,
} from "@/components/finder-grid";
import { FolderGlyph } from "@/components/folder-glyph";
import { GalleryView } from "@/components/gallery-view";
import { Toolbar } from "@/components/toolbar";
import {
  type BookmarkEntry,
  type FolderEntry,
  useLibrary,
} from "@/lib/library";
import { useSyncedId } from "@/lib/offline-queue-store";
import { optionalText } from "@/lib/search-params";
import { itemId, useSelectedItems } from "@/lib/selection";
import { useGoUpShortcut, usePaste } from "@/lib/shortcuts";
import { type Layout, useViewPrefs } from "@/lib/view-prefs";
import { bookmarksIn, itemCountLabel, sortBookmarks } from "@/lib/views";

export const Route = createFileRoute("/_app/")({
  // select: a bookmark or folder to show selected, from "Show in folder".
  // tag: every bookmark with that tag, from the sidebar, instead of a folder.
  validateSearch: z.object({
    folder: optionalText,
    select: optionalText,
    tag: optionalText,
  }),
  component: BrowsePage,
});

function BrowsePage() {
  const { folder, select, tag } = Route.useSearch();
  const { layout, sort } = useViewPrefs();
  const navigate = Route.useNavigate();
  const requestedId = folder as Id<"folders"> | undefined;
  const syncedFolder = useSyncedId(requestedId) as Id<"folders"> | undefined;
  const folderId = syncedFolder ?? requestedId;
  const { loaded, bookmarks, tree, flatFolders } = useLibrary();
  const current = flatFolders.find((entry) => entry._id === folderId);
  const missing =
    !tag && loaded && folderId !== undefined && current === undefined;
  const trail = folderTrail(flatFolders, current);
  const bookmarkItems = (list: BookmarkEntry[]) =>
    sortBookmarks(list, sort).map((bookmark) => ({
      kind: "bookmark" as const,
      bookmark,
    }));
  const itemsIn = (parent: FolderEntry | undefined): GridItem[] => [
    ...(parent ? parent.children : tree).map((child) => ({
      kind: "folder" as const,
      folder: child,
      itemCount:
        child.children.length + bookmarksIn(bookmarks, child._id).length,
    })),
    ...bookmarkItems(bookmarksIn(bookmarks, parent?._id)),
  ];
  const tagged = tag
    ? bookmarkItems(bookmarks.filter((entry) => entry.tags?.includes(tag)))
    : undefined;
  const items = tagged ?? (folderId && !current ? [] : itemsIn(current));
  const title = tag ?? current?.name ?? "Bookmarks";
  const revealed = items.find((item) => itemId(item) === select);

  useEffect(() => {
    if (syncedFolder) {
      navigate({ search: { folder: syncedFolder }, replace: true });
    }
  }, [navigate, syncedFolder]);

  usePaste(current?._id);
  useGoUpShortcut(current?.parentId, current !== undefined);

  // Columns show even an empty folder, as an empty column.
  let content: ReactNode = null;
  if (missing) {
    content = <MissingFolder />;
  } else if (layout === "columns" ? loaded : items.length > 0) {
    content = (
      <FolderView
        columns={tagged ? [{ items: tagged }] : folderColumns(trail, itemsIn)}
        items={items}
        itemsIn={itemsIn}
        key={`${tag ?? folderId ?? "top-level"}:${layout}:${select ?? ""}`}
        label={title}
        layout={layout}
        revealKey={revealed && gridItemKey(revealed)}
      />
    );
  } else if (loaded) {
    content = <EmptyView tag={tag} />;
  }

  return (
    <>
      <Toolbar title={title} view />
      <main
        className={cn(
          "flex flex-1 flex-col",
          (layout === "columns" || layout === "gallery") &&
            "min-h-0 basis-0 overflow-hidden"
        )}
      >
        {content}
      </main>
      <footer
        className="bg-background/75 sticky bottom-0 z-20 border-t backdrop-blur-xl"
        data-sticky="bottom"
      >
        <Breadcrumbs tag={tag} trail={trail} />
        <StatusBar count={items.length} />
      </footer>
    </>
  );
}

function FolderView({
  layout,
  columns,
  items,
  itemsIn,
  label,
  revealKey,
}: {
  layout: Layout;
  columns: Column[];
  items: GridItem[];
  itemsIn: (folder: FolderEntry) => GridItem[];
  label: string;
  revealKey?: string;
}) {
  if (layout === "columns") {
    return (
      <ColumnView columns={columns} itemsIn={itemsIn} revealKey={revealKey} />
    );
  }
  if (layout === "gallery") {
    return <GalleryView items={items} revealKey={revealKey} />;
  }
  return (
    <FinderGrid
      items={items}
      itemsIn={itemsIn}
      label={label}
      layout={layout}
      revealKey={revealKey}
    />
  );
}

// A column for the top level and for each folder down to the open one.
function folderColumns(
  trail: FolderEntry[],
  itemsIn: (folder: FolderEntry | undefined) => GridItem[]
): Column[] {
  return [undefined, ...trail].map((parent, index) => {
    const next = trail[index];
    return {
      folderId: parent?._id ?? null,
      items: itemsIn(parent),
      chosen: next && gridItemKey({ kind: "folder", folder: next }),
    };
  });
}

function EmptyView({ tag }: { tag?: string }) {
  if (!tag) {
    return <EmptyFolder />;
  }
  return (
    <p className="text-muted-foreground px-6 py-24 text-center text-sm">
      No bookmarks are tagged “{tag}”.
    </p>
  );
}

function folderTrail(folders: FolderEntry[], current: FolderEntry | undefined) {
  const byId = new Map(folders.map((folder) => [folder._id, folder]));
  const trail: FolderEntry[] = [];
  let cursor = current;
  while (cursor) {
    trail.unshift(cursor);
    cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined;
  }
  return trail;
}

function StatusBar({ count }: { count: number }) {
  const selected = useSelectedItems().length;
  return (
    <p
      aria-live="polite"
      className="text-muted-foreground border-t px-3 py-1 text-center text-[0.6875rem]"
    >
      {statusText(count, selected)}
    </p>
  );
}

// Rows inside open folders in List aren't counted, so their selection can
// outnumber the folder's own items.
function statusText(count: number, selected: number) {
  if (selected === 0) {
    return itemCountLabel(count);
  }
  return selected > count
    ? `${selected} selected`
    : `${selected} of ${count} selected`;
}

function EmptyFolder() {
  return (
    <div className="text-muted-foreground flex flex-col items-center gap-3 px-6 py-24 text-center text-sm">
      <FolderGlyph className="h-16 w-20 opacity-60" />
      <p className="text-foreground font-medium">This folder is empty</p>
      <p>
        Copy a link and press ⌘V here, use ⌘K, or ask your agent to save one.
      </p>
    </div>
  );
}

function MissingFolder() {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-24 text-center text-sm">
      <p className="font-medium">This folder no longer exists.</p>
      <Link
        className="text-meta underline"
        search={{ folder: undefined }}
        to="/"
      >
        Back to Bookmarks
      </Link>
    </div>
  );
}
