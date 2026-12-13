import { useDroppable } from "@dnd-kit/react";
import { Link } from "@tanstack/react-router";
import { HeartPulseIcon, LibraryIcon, SettingsIcon } from "lucide-react";
import type { ReactNode } from "react";
import { FolderGlyph } from "@/components/folder-glyph";
import { type DropTarget, dropTargetId } from "@/lib/drag";
import { useLibrary } from "@/lib/library";

const ROW =
  "text-sidebar-foreground hover:bg-sidebar-accent/60 aria-[current=page]:bg-sidebar-accent data-[over=true]:bg-selection flex items-center gap-2 rounded-md px-2 py-1 text-[0.8125rem] data-[over=true]:text-white";

export function Sidebar() {
  const { tree } = useLibrary();
  return (
    <nav
      aria-label="Sidebar"
      className="bg-sidebar sticky top-0 hidden h-svh w-52 shrink-0 flex-col gap-4 overflow-y-auto border-r px-2.5 pb-4 md:flex"
    >
      <div className="flex h-13 shrink-0 items-center gap-2 px-2">
        <img
          alt=""
          className="size-5"
          height={20}
          src="/favicon.svg"
          width={20}
        />
        <span className="text-sm font-semibold">SchnellBuch</span>
      </div>
      <Section label="Favorites">
        <FolderRow
          icon={<LibraryIcon className="text-selection size-4" />}
          label="Bookmarks"
          target={{ folderId: null }}
        />
        <li>
          <Link className={ROW} to="/health">
            <HeartPulseIcon className="text-selection size-4" />
            Library health
          </Link>
        </li>
        <li>
          <Link className={ROW} to="/settings">
            <SettingsIcon className="text-selection size-4" />
            Settings
          </Link>
        </li>
      </Section>
      {tree.length > 0 ? (
        <Section label="Folders">
          {tree.map((entry) => (
            <FolderRow
              icon={
                <FolderGlyph
                  className="h-3.5 w-4.5 shrink-0"
                  color={entry.color}
                  mark={entry.mark}
                />
              }
              key={entry._id}
              label={entry.name}
              target={{ folderId: entry._id }}
            />
          ))}
        </Section>
      ) : null}
    </nav>
  );
}

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-muted-foreground px-2 pb-1 text-[0.6875rem] font-semibold">
        {label}
      </h2>
      <ul className="flex flex-col gap-px">{children}</ul>
    </section>
  );
}

function FolderRow({
  icon,
  label,
  target,
}: {
  icon: ReactNode;
  label: string;
  target: DropTarget;
}) {
  const { ref, isDropTarget } = useDroppable({
    id: `sidebar-${dropTargetId(target)}`,
    data: target,
  });
  return (
    <li>
      <Link
        activeOptions={{ explicitUndefined: true }}
        className={ROW}
        data-over={isDropTarget}
        ref={ref}
        search={{ folder: target.folderId ?? undefined }}
        to="/"
      >
        {icon}
        <span className="truncate">{label}</span>
      </Link>
    </li>
  );
}
