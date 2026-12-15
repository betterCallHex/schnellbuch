import { useDroppable } from "@dnd-kit/react";
import { Link } from "@tanstack/react-router";
import { HeartPulseIcon, LibraryIcon, SettingsIcon } from "lucide-react";
import type { ReactNode } from "react";
import { FolderGlyph } from "@/components/folder-glyph";
import { type DropTarget, dropTargetId } from "@/lib/drag";
import { useLibrary } from "@/lib/library";
import { tagsInUse } from "@/lib/views";

const ROW =
  "text-sidebar-foreground hover:bg-unemphasized/60 aria-[current=page]:bg-unemphasized data-[over=true]:bg-selection flex h-7 items-center gap-2 rounded-lg px-2 text-[0.8125rem] data-[over=true]:text-white";

export function Sidebar() {
  const { tree, bookmarks } = useLibrary();
  const tags = tagsInUse(bookmarks);
  return (
    <div className="sticky top-0 hidden h-svh w-56 shrink-0 p-2 pr-0 md:block">
      <nav
        aria-label="Sidebar"
        className="bg-sidebar flex h-full flex-col gap-4 overflow-y-auto rounded-[1.125rem] px-2.5 pb-4 shadow-[0_0_0_0.5px_var(--glass-edge),var(--glass-shadow)] backdrop-blur-2xl"
      >
        <div className="flex h-11 shrink-0 items-center gap-2 px-2">
          <img
            alt=""
            className="size-4"
            height={16}
            src="/favicon.svg"
            width={16}
          />
          <span className="text-[0.8125rem] font-semibold">SchnellBuch</span>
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
        {tags.length > 0 ? (
          <Section label="Tags">
            {tags.map(({ tag }) => (
              <li key={tag}>
                <Link className={ROW} search={{ tag }} to="/">
                  <span
                    aria-hidden
                    className="border-muted-foreground mx-0.5 size-3 shrink-0 rounded-full border-[1.5px]"
                  />
                  <span className="truncate">{tag}</span>
                </Link>
              </li>
            ))}
          </Section>
        ) : null}
      </nav>
    </div>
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
        search={{ folder: target.folderId ?? undefined, tag: undefined }}
        to="/"
      >
        {icon}
        <span className="truncate">{label}</span>
      </Link>
    </li>
  );
}
