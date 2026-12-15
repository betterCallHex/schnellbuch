import { useHotkeys } from "@tanstack/react-hotkeys";
import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useOpenDialog } from "@/components/app-dialogs";
import { useLibraryEdits } from "@/lib/library-edits";
import { itemId, type LibraryItem, showSelection } from "@/lib/selection";
import { putOnClipboard, SHORTCUTS } from "@/lib/shortcuts";

// Opening and deleting items, the same in every view.
export function useItemActions() {
  const navigate = useNavigate();
  const openDialog = useOpenDialog();
  const edits = useLibraryEdits();

  function open(item: LibraryItem) {
    if (item.kind === "folder") {
      navigate({ to: "/", search: { folder: item.folder._id } });
      return;
    }
    window.open(item.bookmark.url, "_blank", "noopener,noreferrer");
  }

  function remove(items: LibraryItem[]) {
    const [only] = items;
    if (items.length === 1 && only?.kind === "folder") {
      openDialog({ kind: "delete-folder", folder: only.folder });
      return;
    }
    if (items.some((item) => item.kind === "folder")) {
      openDialog({ kind: "delete-items", items });
      return;
    }
    edits.deleteItems(items);
  }

  return { open, remove };
}

// Hands the view's selection to the Edit menu and the status bar, and ⌘C and
// ⌘X to the clipboard.
export function useSelectionShared(items: LibraryItem[]) {
  const ids = items.map(itemId).join();
  // biome-ignore lint/correctness/useExhaustiveDependencies: ids stands for items, which is a new array every render
  useEffect(() => {
    showSelection(items);
  }, [ids]);

  useEffect(() => () => showSelection([]), []);

  useHotkeys(
    [
      {
        hotkey: SHORTCUTS.copy,
        callback: () => putOnClipboard(items, "copy"),
      },
      {
        hotkey: SHORTCUTS.cut,
        callback: () => putOnClipboard(items, "cut"),
      },
    ],
    { enabled: items.length > 0, ignoreInputs: true }
  );
}
