import {
  KeyboardSensor,
  PointerActivationConstraints,
  PointerSensor,
} from "@dnd-kit/dom";
import { useDraggable, useDroppable } from "@dnd-kit/react";
import type { Id } from "@schnellbuch/backend/data-model";
import type { LibraryItem } from "@/lib/selection";

const CONTROLS = "button, input, select, textarea";
const TOUCH_HOLD_MS = 250;
const TOUCH_TOLERANCE_PX = 5;
const MOUSE_DISTANCE_PX = 5;

export type DragItem =
  | { kind: "bookmark"; id: Id<"bookmarks"> }
  | { kind: "folder"; id: Id<"folders"> };

export interface DropTarget {
  folderId: Id<"folders"> | null;
}

export function dragItemId(item: DragItem) {
  return `${item.kind}:${item.id}`;
}

export function dropTargetId(target: DropTarget) {
  return `drop:${target.folderId ?? "top-level"}`;
}

// Lets an item be dragged, and a folder take what's dropped on it.
export function useItemDragDrop(item: LibraryItem) {
  const drag: DragItem =
    item.kind === "folder"
      ? { kind: "folder", id: item.folder._id }
      : { kind: "bookmark", id: item.bookmark._id };
  const target: DropTarget = {
    folderId: item.kind === "folder" ? item.folder._id : null,
  };
  const { ref: dragRef, isDragging } = useDraggable({
    id: dragItemId(drag),
    data: drag,
  });
  const { ref: dropRef, isDropTarget } = useDroppable({
    id: item.kind === "folder" ? dropTargetId(target) : `none:${drag.id}`,
    data: target,
    disabled: item.kind !== "folder",
  });
  return {
    ref: (element: Element | null) => {
      dragRef(element);
      dropRef(element);
    },
    isDragging,
    isDropTarget,
  };
}

export const dragSensors = [
  PointerSensor.configure({
    activationConstraints: dragStartConstraints,
    preventActivation: startsOnControl,
  }),
  KeyboardSensor.configure({
    keyboardCodes: {
      start: ["Space"],
      cancel: ["Escape"],
      end: ["Space", "Enter"],
      up: ["ArrowUp"],
      down: ["ArrowDown"],
      left: ["ArrowLeft"],
      right: ["ArrowRight"],
    },
  }),
];

function startsOnControl(event: PointerEvent) {
  return (
    event.target instanceof Element && event.target.closest(CONTROLS) !== null
  );
}

function dragStartConstraints(event: PointerEvent) {
  if (event.pointerType === "touch") {
    return [
      new PointerActivationConstraints.Delay({
        value: TOUCH_HOLD_MS,
        tolerance: TOUCH_TOLERANCE_PX,
      }),
    ];
  }
  return [
    new PointerActivationConstraints.Distance({ value: MOUSE_DISTANCE_PX }),
  ];
}
