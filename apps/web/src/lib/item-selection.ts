import { useState } from "react";
import { clickSelection, type Selection } from "@/lib/grid-navigation";

// Selection over a single row of items, for Columns and Gallery.
export function useItemSelection<Item>(
  items: Item[],
  keyOf: (item: Item) => string,
  initial?: string
) {
  const [selection, setSelection] = useState<Selection>(() =>
    initial ? { keys: [initial], anchor: initial, lead: initial } : { keys: [] }
  );
  const keys = items.map(keyOf);
  const selectedKeys = new Set(
    selection.keys.filter((key) => keys.includes(key))
  );
  const selected = items.filter((item) => selectedKeys.has(keyOf(item)));
  const leadIndex = selection.lead ? keys.indexOf(selection.lead) : -1;

  function click(
    key: string,
    modifiers: { toggle?: boolean; extend?: boolean }
  ) {
    setSelection(clickSelection(selection, keys, key, modifiers));
  }

  // Moves the lead by one, as ↑↓ or ←→ do.
  function step(offset: -1 | 1, extend: boolean) {
    const index =
      leadIndex === -1
        ? 0
        : Math.min(Math.max(leadIndex + offset, 0), keys.length - 1);
    const key = keys[index];
    if (key) {
      click(key, { extend });
    }
  }

  return {
    selectedKeys,
    selected,
    lead: leadIndex === -1 ? undefined : items[leadIndex],
    leadKey: leadIndex === -1 ? undefined : keys[leadIndex],
    click,
    step,
    selectAll: () =>
      setSelection({ keys, anchor: keys[0], lead: selection.lead ?? keys[0] }),
    clear: () => setSelection({ keys: [] }),
  };
}
