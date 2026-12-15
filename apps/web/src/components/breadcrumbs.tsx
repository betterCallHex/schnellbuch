import { useDroppable } from "@dnd-kit/react";
import { Link } from "@tanstack/react-router";
import { ChevronRightIcon, LibraryIcon } from "lucide-react";
import type { ReactNode } from "react";
import { FolderGlyph } from "@/components/folder-glyph";
import { type DropTarget, dropTargetId } from "@/lib/drag";
import type { FolderEntry } from "@/lib/library";

export function Breadcrumbs({
  trail,
  tag,
}: {
  trail: FolderEntry[];
  // Browsing a tag, which has no place among the folders.
  tag?: string;
}) {
  if (tag) {
    return (
      <p className="flex items-center gap-1.5 px-3 py-1 text-xs">
        <span
          aria-hidden
          className="border-muted-foreground size-2.5 rounded-full border-[1.5px]"
        />
        {tag}
      </p>
    );
  }
  return (
    <nav aria-label="Folder path" className="overflow-x-auto px-2 py-0.5">
      <ol className="flex min-w-0 items-center gap-0.5 text-xs">
        <Crumb
          icon={<LibraryIcon className="text-selection size-3.5 shrink-0" />}
          label="Bookmarks"
          target={{ folderId: null }}
        />
        {trail.map((folder) => (
          <li className="flex min-w-0 items-center gap-0.5" key={folder._id}>
            <ChevronRightIcon
              aria-hidden
              className="text-muted-foreground size-3 shrink-0"
            />
            <Crumb
              icon={
                <FolderGlyph
                  className="h-3 w-4 shrink-0"
                  color={folder.color}
                  mark={folder.mark}
                />
              }
              label={folder.name}
              target={{ folderId: folder._id }}
            />
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Crumb({
  label,
  icon,
  target,
}: {
  label: string;
  icon: ReactNode;
  target: DropTarget;
}) {
  const { ref, isDropTarget } = useDroppable({
    id: `crumb-${dropTargetId(target)}`,
    data: target,
  });
  return (
    <Link
      activeOptions={{ explicitUndefined: true }}
      className="text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:text-foreground data-[over=true]:bg-selection flex min-w-0 items-center gap-1 rounded px-1 py-0.5 data-[over=true]:text-white"
      data-over={isDropTarget}
      ref={ref}
      search={{ folder: target.folderId ?? undefined }}
      to="/"
    >
      {icon}
      <span className="truncate">{label}</span>
    </Link>
  );
}
