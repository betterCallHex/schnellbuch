import { CloudUploadIcon, TagIcon, TriangleAlertIcon } from "lucide-react";
import { Favicon } from "@/components/favicon";
import { FolderGlyph } from "@/components/folder-glyph";
import type { LibraryItem } from "@/lib/selection";

const FOLDER_SIZE = {
  row: "h-4 w-5 shrink-0",
  tile: "h-14 w-[4.5rem] drop-shadow-sm",
  thumb: "h-9 w-11 drop-shadow-sm",
  large: "h-28 w-36 drop-shadow-md",
  stage: "h-44 w-56 drop-shadow-lg",
};

const BOOKMARK_SIZE = {
  tile: ["size-14 rounded-2xl", "size-7 rounded-md"],
  thumb: ["size-9 rounded-[0.6rem]", "size-5 rounded"],
  large: ["size-28 rounded-[1.75rem] shadow-md", "size-14 rounded-xl"],
  stage: ["size-44 rounded-[2.75rem] shadow-lg", "size-22 rounded-2xl"],
};

// A folder or a bookmark's site icon, from a 16px row to a preview.
export function ItemGlyph({
  item,
  size,
}: {
  item: LibraryItem;
  size: keyof typeof FOLDER_SIZE;
}) {
  if (item.kind === "folder") {
    return (
      <FolderGlyph
        className={FOLDER_SIZE[size]}
        color={item.folder.color}
        mark={item.folder.mark}
      />
    );
  }
  if (size === "row") {
    return (
      <Favicon
        className="size-4 shrink-0 rounded-sm"
        src={item.bookmark.faviconUrl}
      />
    );
  }
  const [box, icon] = BOOKMARK_SIZE[size];
  return (
    <span
      className={`bg-card flex shrink-0 items-center justify-center border shadow-sm ${box}`}
    >
      <Favicon className={icon} src={item.bookmark.faviconUrl} />
    </span>
  );
}

export function TagBadge({ tags }: { tags: string[] }) {
  const label = `Tagged ${tags.join(", ")}`;
  return (
    <span
      className="bg-background text-muted-foreground flex size-5 items-center justify-center rounded-full border shadow-sm"
      title={label}
    >
      <TagIcon aria-hidden className="size-3" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function PendingBadge() {
  return (
    <span
      className="bg-background text-muted-foreground flex size-5 items-center justify-center rounded-full border shadow-sm"
      title="Waiting to sync"
    >
      <CloudUploadIcon aria-hidden className="size-3" />
      <span className="sr-only">Waiting to sync</span>
    </span>
  );
}

export function BrokenBadge() {
  return (
    <span
      className="bg-background flex size-5 items-center justify-center rounded-full border text-amber-600 shadow-sm"
      title="This page seems to be gone"
    >
      <TriangleAlertIcon aria-hidden className="size-3" />
      <span className="sr-only">This page seems to be gone</span>
    </span>
  );
}
