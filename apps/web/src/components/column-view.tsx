import { useDroppable } from "@dnd-kit/react";
import type { Id } from "@schnellbuch/backend/data-model";
import { detectPlatform, useHotkeys } from "@tanstack/react-hotkeys";
import { useNavigate } from "@tanstack/react-router";
import { cn } from "cn";
import {
  ChevronRightIcon,
  CloudUploadIcon,
  TriangleAlertIcon,
} from "lucide-react";
import {
  type MouseEvent,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";
import { type GridItem, gridItemKey } from "@/components/finder-grid";
import { useItemActions, useSelectionShared } from "@/components/item-actions";
import { ItemGlyph } from "@/components/item-glyph";
import { ItemMenu } from "@/components/item-menu";
import { ItemPreview } from "@/components/item-preview";
import { ContextMenu, ContextMenuTrigger } from "@/components/ui/context-menu";
import { useHeldClip } from "@/lib/clipboard";
import { type DropTarget, useItemDragDrop } from "@/lib/drag";
import { useItemSelection } from "@/lib/item-selection";
import { type FolderEntry, useLibrary } from "@/lib/library";
import { itemId, itemName, type LibraryItem } from "@/lib/selection";

export interface Column {
  // The key of the folder open in the next column.
  chosen?: string;
  // The folder the column lists: null for the top level, undefined for a
  // list that isn't a folder (a tag).
  folderId?: Id<"folders"> | null;
  items: GridItem[];
}

// Finder's column view: one column per folder down to the open one. A
// folder selected there shows its contents in the next column, a bookmark
// its preview.
export function ColumnView({
  columns,
  itemsIn,
  revealKey,
}: {
  columns: Column[];
  itemsIn: (folder: FolderEntry) => GridItem[];
  revealKey?: string;
}) {
  const active = columns.at(-1) ?? { items: [] };
  const selection = useItemSelection(active.items, gridItemKey, revealKey);
  const { open, remove } = useItemActions();
  const navigate = useNavigate();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLDivElement>(null);
  const [only] = selection.selected.length === 1 ? selection.selected : [];
  useSelectionShared(selection.selected);

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) {
      return;
    }
    for (const row of scroller.querySelectorAll(
      '[data-state="chosen"], [data-state="selected"]'
    )) {
      row.scrollIntoView({ block: "nearest" });
    }
    scroller.scrollLeft = scroller.scrollWidth;
    // Opening a folder replaces the columns, which drops the focus.
    if (document.activeElement === document.body) {
      activeRef.current?.focus({ preventScroll: true });
    }
  }, []);

  const onlyKey = only ? gridItemKey(only) : undefined;
  // biome-ignore lint/correctness/useExhaustiveDependencies: the column after the active one changes with the one selected item
  useEffect(() => {
    scrollerRef.current?.scrollTo({
      left: scrollerRef.current.scrollWidth,
      behavior: "smooth",
    });
  }, [onlyKey]);

  useEffect(() => {
    if (selection.leadKey) {
      activeRef.current
        ?.querySelector(`[data-key="${CSS.escape(selection.leadKey)}"]`)
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [selection.leadKey]);

  function goTo(folderId: Id<"folders"> | null | undefined, item?: GridItem) {
    navigate({
      to: "/",
      search: {
        folder: folderId ?? undefined,
        select: item ? itemId(item) : undefined,
      },
    });
  }

  function enter(folder: FolderEntry) {
    goTo(folder._id, itemsIn(folder)[0]);
  }

  function leave() {
    const parent = columns.at(-2);
    const current = parent?.items.find(
      (item) => gridItemKey(item) === parent.chosen
    );
    if (parent && current) {
      goTo(parent.folderId, current);
    }
  }

  useHotkeys(
    [
      { hotkey: "ArrowUp", callback: () => selection.step(-1, false) },
      { hotkey: "ArrowDown", callback: () => selection.step(1, false) },
      { hotkey: "Shift+ArrowUp", callback: () => selection.step(-1, true) },
      { hotkey: "Shift+ArrowDown", callback: () => selection.step(1, true) },
      {
        hotkey: "ArrowRight",
        callback: () => only?.kind === "folder" && enter(only.folder),
      },
      { hotkey: "ArrowLeft", callback: leave },
      {
        hotkey: "Enter",
        callback: () => selection.lead && open(selection.lead),
      },
      {
        hotkey: "Mod+Backspace",
        callback: () =>
          selection.selected.length > 0 && remove(selection.selected),
      },
      { hotkey: "Escape", callback: selection.clear },
      { hotkey: "Mod+A", callback: selection.selectAll },
    ],
    { target: activeRef, ignoreInputs: false }
  );

  function pick(item: GridItem, event: MouseEvent) {
    const mac = detectPlatform() === "mac";
    selection.click(gridItemKey(item), {
      toggle: event.metaKey || (!mac && event.ctrlKey),
      extend: event.shiftKey,
    });
  }

  return (
    <div
      className="flex h-full min-h-0 overflow-x-auto overflow-y-hidden"
      ref={scrollerRef}
    >
      {columns.slice(0, -1).map((column) => (
        <ColumnList
          column={column}
          key={column.folderId ?? "top-level"}
          onOpen={open}
          onPick={(item) => goTo(column.folderId, item)}
        />
      ))}
      <ColumnList
        column={active}
        listRef={activeRef}
        onMenu={(item) => {
          if (!selection.selectedKeys.has(gridItemKey(item))) {
            selection.click(gridItemKey(item), {});
          }
        }}
        onOpen={open}
        onPick={pick}
        selectedKeys={selection.selectedKeys}
        selection={selection.selected}
      />
      {only?.kind === "folder" ? (
        <ColumnList
          column={{ folderId: only.folder._id, items: itemsIn(only.folder) }}
          key={only.folder._id}
          onOpen={open}
          onPick={(item) => goTo(only.folder._id, item)}
        />
      ) : null}
      {only?.kind === "bookmark" ? (
        <aside className="w-72 shrink-0 overflow-y-auto border-r">
          <ItemPreview item={only} onOpen={() => open(only)} />
        </aside>
      ) : null}
    </div>
  );
}

function ColumnList({
  column,
  listRef,
  onMenu,
  onOpen,
  onPick,
  selectedKeys,
  selection = [],
}: {
  column: Column;
  listRef?: RefObject<HTMLDivElement | null>;
  onMenu?: (item: GridItem) => void;
  onOpen: (item: LibraryItem) => void;
  onPick: (item: GridItem, event: MouseEvent) => void;
  // Only the active column selects; the others show which folder is open.
  selectedKeys?: Set<string>;
  selection?: LibraryItem[];
}) {
  const target: DropTarget = { folderId: column.folderId ?? null };
  const { ref: dropRef, isDropTarget } = useDroppable({
    id: `column-${target.folderId ?? "top-level"}`,
    data: target,
    disabled: column.folderId === undefined,
  });
  const active = selectedKeys !== undefined;
  return (
    <div
      aria-label="Column"
      aria-multiselectable={active}
      className="data-[over=true]:bg-selection/10 flex w-60 shrink-0 flex-col gap-px overflow-y-auto border-r p-1.5 outline-none"
      data-over={isDropTarget}
      ref={(element) => {
        dropRef(element);
        if (listRef) {
          listRef.current = element;
        }
      }}
      role="listbox"
      tabIndex={active ? 0 : -1}
    >
      {column.items.map((item) => {
        const key = gridItemKey(item);
        let state: RowState = "none";
        if (selectedKeys?.has(key)) {
          state = "selected";
        } else if (key === column.chosen) {
          state = "chosen";
        }
        return (
          <ColumnRow
            item={item}
            key={key}
            onMenu={() => onMenu?.(item)}
            onOpen={() => onOpen(item)}
            onPick={(event) => onPick(item, event)}
            selection={selection}
            state={state}
          />
        );
      })}
    </div>
  );
}

type RowState = "none" | "chosen" | "selected";

function ColumnRow({
  item,
  state,
  selection,
  onMenu,
  onOpen,
  onPick,
}: {
  item: GridItem;
  state: RowState;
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
  const gone =
    item.kind === "bookmark" && item.bookmark.linkCheck?.status === "gone";
  const name = itemName(item);
  return (
    <ContextMenu onOpenChange={(opened) => opened && onMenu()}>
      <ContextMenuTrigger
        render={
          // biome-ignore lint/a11y/useKeyWithClickEvents: the column's listbox handles the keys
          <div
            aria-selected={state !== "none"}
            className={cn(
              "group flex h-6 shrink-0 items-center gap-1.5 rounded-[0.3125rem] px-2 text-[0.8125rem] select-none",
              "data-[state=chosen]:bg-unemphasized data-[state=selected]:bg-selection data-[state=selected]:text-white",
              "data-[over=true]:bg-selection/20 data-[cut=true]:opacity-50 data-[dragging=true]:opacity-40"
            )}
            data-cut={cut}
            data-dragging={isDragging}
            data-key={gridItemKey(item)}
            data-over={isDropTarget}
            data-state={state}
            onClick={onPick}
            onDoubleClick={onOpen}
            ref={ref}
            role="option"
            tabIndex={-1}
            title={name}
          />
        }
      >
        <ItemGlyph item={item} size="row" />
        <span className="min-w-0 flex-1 truncate">{name}</span>
        {pendingIds.has(id) ? (
          <CloudUploadIcon
            aria-label="Waiting to sync"
            className="text-muted-foreground size-3.5 shrink-0 group-data-[state=selected]:text-white"
          />
        ) : null}
        {gone ? (
          <TriangleAlertIcon
            aria-label="This page seems to be gone"
            className="size-3.5 shrink-0 text-amber-600"
          />
        ) : null}
        {item.kind === "folder" ? (
          <ChevronRightIcon
            aria-hidden
            className="text-muted-foreground size-3.5 shrink-0 group-data-[state=selected]:text-white"
          />
        ) : null}
      </ContextMenuTrigger>
      <ItemMenu item={item} onOpen={onOpen} selection={selection} />
    </ContextMenu>
  );
}
