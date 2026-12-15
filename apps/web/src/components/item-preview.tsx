import type { ReactNode } from "react";
import type { GridItem } from "@/components/finder-grid";
import { ItemGlyph } from "@/components/item-glyph";
import { Button } from "@/components/ui/button";
import { displayHost, itemCountLabel } from "@/lib/views";

const DATE = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

const LINK_STATUS = {
  ok: "Answers",
  gone: "Seems gone",
  unsure: "Couldn't tell",
};

// Finder's preview pane: a big icon, the name, then the item's information.
export function ItemPreview({
  item,
  glyph = true,
  onOpen,
}: {
  item: GridItem;
  glyph?: boolean;
  onOpen: () => void;
}) {
  return (
    <div className="flex flex-col gap-4 p-4 text-[0.8125rem]">
      <div className="flex flex-col items-center gap-2 pt-4 text-center">
        {glyph ? <ItemGlyph item={item} size="large" /> : null}
        <p className="mt-2 text-[0.9375rem] font-semibold break-words">
          {item.kind === "folder" ? item.folder.name : item.bookmark.title}
        </p>
        <p className="text-muted-foreground text-xs">
          {item.kind === "folder"
            ? `Folder · ${itemCountLabel(item.itemCount)}`
            : "Bookmark"}
        </p>
      </div>
      {item.kind === "bookmark" && (item.bookmark.tags ?? []).length > 0 ? (
        <ul className="flex flex-wrap justify-center gap-1">
          {item.bookmark.tags?.map((tag) => (
            <li
              className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[0.6875rem]"
              key={tag}
            >
              {tag}
            </li>
          ))}
        </ul>
      ) : null}
      <section>
        <h3 className="border-b pb-1.5 font-semibold">Information</h3>
        <dl className="divide-y">
          {item.kind === "folder" ? (
            <>
              <Row label="Items">{item.itemCount}</Row>
              <Row label="Created">
                {DATE.format(item.folder._creationTime)}
              </Row>
            </>
          ) : (
            <>
              <Row label="Site">
                <a
                  className="text-meta hover:underline"
                  href={item.bookmark.url}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {displayHost(item.bookmark.url)}
                </a>
              </Row>
              <Row label="Added">
                {DATE.format(
                  item.bookmark.savedAt ?? item.bookmark._creationTime
                )}
              </Row>
              {item.bookmark.linkCheck ? (
                <Row label="Link">
                  {LINK_STATUS[item.bookmark.linkCheck.status]}
                </Row>
              ) : null}
            </>
          )}
        </dl>
      </section>
      {item.kind === "bookmark" && item.bookmark.note ? (
        <section>
          <h3 className="border-b pb-1.5 font-semibold">Note</h3>
          <p className="text-muted-foreground pt-1.5 whitespace-pre-wrap">
            {item.bookmark.note}
          </p>
        </section>
      ) : null}
      <Button
        className="glass self-center rounded-full px-4 hover:bg-(--glass)"
        onClick={onOpen}
        size="sm"
        variant="ghost"
      >
        {item.kind === "folder" ? "Open" : "Open in New Tab"}
      </Button>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-3 py-1.5">
      <dt className="text-muted-foreground shrink-0">{label}</dt>
      <dd className="min-w-0 truncate text-right">{children}</dd>
    </div>
  );
}
