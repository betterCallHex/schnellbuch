import { detectPlatform, useHotkeys } from "@tanstack/react-hotkeys";
import { cn } from "cn";
import { type MouseEvent, useEffect, useLayoutEffect, useRef } from "react";
import { type GridItem, gridItemKey } from "@/components/finder-grid";
import { useItemActions, useSelectionShared } from "@/components/item-actions";
import { ItemGlyph } from "@/components/item-glyph";
import { ItemMenu } from "@/components/item-menu";
import { ItemPreview } from "@/components/item-preview";
import { Button } from "@/components/ui/button";
import { ContextMenu, ContextMenuTrigger } from "@/components/ui/context-menu";
import { useHeldClip } from "@/lib/clipboard";
import { useItemDragDrop } from "@/lib/drag";
import { useItemSelection } from "@/lib/item-selection";
import { useLibrary } from "@/lib/library";
import { itemId, itemName, type LibraryItem } from "@/lib/selection";
import { displayHost, itemCountLabel } from "@/lib/views";

// Finder's gallery: the selected item large, its information beside it, and
// every item in a strip underneath.
export function GalleryView({
  items,
  revealKey,
}: {
  items: GridItem[];
  revealKey?: string;
}) {
  const [first] = items;
  const selection = useItemSelection(
    items,
    gridItemKey,
    revealKey ?? (first ? gridItemKey(first) : undefined)
  );
  const { open, remove } = useItemActions();
  const stripRef = useRef<HTMLDivElement>(null);
  const shown = selection.lead ?? selection.selected[0];
  useSelectionShared(selection.selected);

  useLayoutEffect(() => {
    if (document.activeElement === document.body) {
      stripRef.current?.focus({ preventScroll: true });
    }
  }, []);

  useEffect(() => {
    if (selection.leadKey) {
      stripRef.current
        ?.querySelector(`[data-key="${CSS.escape(selection.leadKey)}"]`)
        ?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }, [selection.leadKey]);

  useHotkeys(
    [
      { hotkey: "ArrowLeft", callback: () => selection.step(-1, false) },
      { hotkey: "ArrowRight", callback: () => selection.step(1, false) },
      { hotkey: "Shift+ArrowLeft", callback: () => selection.step(-1, true) },
      { hotkey: "Shift+ArrowRight", callback: () => selection.step(1, true) },
      { hotkey: "Enter", callback: () => shown && open(shown) },
      {
        hotkey: "Mod+Backspace",
        callback: () =>
          selection.selected.length > 0 && remove(selection.selected),
      },
      { hotkey: "Escape", callback: selection.clear },
      { hotkey: "Mod+A", callback: selection.selectAll },
    ],
    { target: stripRef, ignoreInputs: false }
  );

  return (
    <div className="flex h-full min-h-0">
      <div className="flex min-w-0 flex-1 flex-col">
        <Stage
          count={selection.selected.length}
          item={shown}
          onOpen={() => shown && open(shown)}
        />
        <div
          aria-label="Items"
          aria-multiselectable
          className="shrink-0 overflow-x-auto px-4 pt-2 pb-4 outline-none"
          ref={stripRef}
          role="listbox"
          tabIndex={0}
        >
          <div className="mx-auto flex w-max gap-1">
            {items.map((item) => {
              const key = gridItemKey(item);
              return (
                <Thumb
                  item={item}
                  key={key}
                  onMenu={() => {
                    if (!selection.selectedKeys.has(key)) {
                      selection.click(key, {});
                    }
                  }}
                  onOpen={() => open(item)}
                  onPick={(event) => {
                    const mac = detectPlatform() === "mac";
                    selection.click(key, {
                      toggle: event.metaKey || (!mac && event.ctrlKey),
                      extend: event.shiftKey,
                    });
                  }}
                  selected={selection.selectedKeys.has(key)}
                  selection={selection.selected}
                />
              );
            })}
          </div>
        </div>
      </div>
      <aside className="hidden w-64 shrink-0 overflow-y-auto border-l lg:block">
        {shown && selection.selected.length <= 1 ? (
          <ItemPreview glyph={false} item={shown} onOpen={() => open(shown)} />
        ) : null}
      </aside>
    </div>
  );
}

function Stage({
  item,
  count,
  onOpen,
}: {
  item?: GridItem;
  count: number;
  onOpen: () => void;
}) {
  if (!item) {
    return (
      <p className="text-muted-foreground flex min-h-0 flex-1 items-center justify-center text-sm">
        No selection
      </p>
    );
  }
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-hidden p-6 text-center select-none">
      <ItemGlyph item={item} size="stage" />
      <p className="mt-3 max-w-md text-[0.9375rem] font-semibold break-words">
        {count > 1 ? `${count} items selected` : itemName(item)}
      </p>
      {count > 1 ? null : (
        <>
          <p className="text-muted-foreground text-xs">
            {item.kind === "folder"
              ? itemCountLabel(item.itemCount)
              : displayHost(item.bookmark.url)}
          </p>
          {/* Wide screens have Open in the information pane. */}
          <Button
            className="glass rounded-full px-4 hover:bg-(--glass) lg:hidden"
            onClick={onOpen}
            size="sm"
            variant="ghost"
          >
            {item.kind === "folder" ? "Open" : "Open in New Tab"}
          </Button>
        </>
      )}
    </div>
  );
}

function Thumb({
  item,
  selected,
  selection,
  onMenu,
  onOpen,
  onPick,
}: {
  item: GridItem;
  selected: boolean;
  selection: LibraryItem[];
  onMenu: () => void;
  onOpen: () => void;
  onPick: (event: MouseEvent) => void;
}) {
  const id = itemId(item);
  const clip = useHeldClip();
  const { pendingIds } = useLibrary();
  const { ref, isDragging, isDropTarget } = useItemDragDrop(item);
  const cut =
    clip?.mode === "cut" && clip.items.some((entry) => entry.id === id);
  return (
    <ContextMenu onOpenChange={(opened) => opened && onMenu()}>
      <ContextMenuTrigger
        render={
          // biome-ignore lint/a11y/useKeyWithClickEvents: the strip's listbox handles the keys
          <div
            aria-label={itemName(item)}
            aria-selected={selected}
            className={cn(
              "flex size-14 shrink-0 items-center justify-center rounded-lg select-none",
              "aria-selected:bg-unemphasized aria-selected:ring-selection aria-selected:ring-2",
              "data-[over=true]:bg-selection/20 data-[cut=true]:opacity-50 data-[dragging=true]:opacity-40",
              pendingIds.has(id) && "opacity-70"
            )}
            data-cut={cut}
            data-dragging={isDragging}
            data-key={gridItemKey(item)}
            data-over={isDropTarget}
            onClick={onPick}
            onDoubleClick={onOpen}
            ref={ref}
            role="option"
            tabIndex={-1}
            title={itemName(item)}
          />
        }
      >
        <ItemGlyph item={item} size="thumb" />
      </ContextMenuTrigger>
      <ItemMenu item={item} onOpen={onOpen} selection={selection} />
    </ContextMenu>
  );
}
