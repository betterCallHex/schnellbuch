import type { Id } from "@schnellbuch/backend/data-model";
import { detectPlatform } from "@tanstack/react-hotkeys";
import {
  useCanGoBack,
  useNavigate,
  useRouteContext,
  useRouter,
  useSearch,
} from "@tanstack/react-router";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  EllipsisIcon,
  FolderPlusIcon,
  HeartPulseIcon,
  LogOutIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  UploadIcon,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useOpenDialog } from "@/components/app-dialogs";
import { CAPSULE_BUTTON, Capsule } from "@/components/capsule";
import { EditMenu } from "@/components/edit-menu";
import { ImportDialog } from "@/components/import-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ViewMenu, ViewOptions } from "@/components/view-menu";
import { authClient } from "@/lib/auth-client";
import { leaveDevice } from "@/lib/leave-device";
import { tokenSubject } from "@/lib/mirror";
import { useOffline } from "@/lib/offline";
import { queuedEditCount } from "@/lib/offline-queue-store";
import { useExportLibrary } from "@/lib/use-export";

export function Toolbar({
  title,
  view = false,
}: {
  title: string;
  // Whether the page shows a folder, so icons or list and the sort apply.
  view?: boolean;
}) {
  const router = useRouter();
  const canGoBack = useCanGoBack();
  return (
    <header
      className="bg-background/75 sticky top-0 z-20 flex h-13 items-center gap-2 px-2 backdrop-blur-xl md:px-3"
      data-sticky="top"
    >
      <Capsule>
        <Button
          aria-label="Back"
          className={CAPSULE_BUTTON}
          disabled={!canGoBack}
          onClick={() => router.history.back()}
          size="icon"
          variant="ghost"
        >
          <ChevronLeftIcon className="size-5" />
        </Button>
        <Button
          aria-label="Forward"
          className={CAPSULE_BUTTON}
          onClick={() => router.history.forward()}
          size="icon"
          variant="ghost"
        >
          <ChevronRightIcon className="size-5" />
        </Button>
      </Capsule>
      <h1 className="min-w-0 flex-1 truncate px-1 text-[0.9375rem] font-semibold">
        {title}
      </h1>
      {view ? <ViewMenu /> : null}
      <Capsule>
        <EditMenu />
        <NewMenu />
        <MoreMenu view={view} />
      </Capsule>
      <SearchField />
    </header>
  );
}

function SearchField() {
  return (
    <Button
      aria-label="Search"
      className="glass text-muted-foreground hover:text-foreground h-9 justify-start gap-1.5 rounded-full px-3 font-normal hover:bg-(--glass) sm:w-44"
      onClick={openPalette}
      variant="ghost"
    >
      <SearchIcon />
      <span className="hidden sm:inline">Search</span>
    </Button>
  );
}

function openPalette() {
  const mac = detectPlatform() === "mac";
  window.dispatchEvent(
    new KeyboardEvent("keydown", { key: "k", metaKey: mac, ctrlKey: !mac })
  );
}

function NewMenu() {
  const openDialog = useOpenDialog();
  const { folder } = useSearch({ strict: false });
  const folderId = folder as Id<"folders"> | undefined;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            aria-label="New"
            className={CAPSULE_BUTTON}
            size="icon"
            title="New"
            variant="ghost"
          />
        }
      >
        <PlusIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem
          onClick={() => openDialog({ kind: "add-bookmark", folderId })}
        >
          <PlusIcon />
          New bookmark
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => openDialog({ kind: "new-folder", parentId: folderId })}
        >
          <FolderPlusIcon />
          New folder
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled>
          Paste a link to save it
          <DropdownMenuShortcut>⌘V</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MoreMenu({ view }: { view: boolean }) {
  const navigate = useNavigate();
  const exportLibrary = useExportLibrary();
  const [importing, setImporting] = useState(false);
  const offline = useOffline();
  const { token, offlineUserId } = useRouteContext({ from: "__root__" });

  const userId = tokenSubject(token) ?? offlineUserId;

  function signOut() {
    return leaveDevice(userId, () => authClient.signOut());
  }

  function confirmSignOut() {
    const waiting = queuedEditCount();
    if (waiting === 0) {
      return signOut();
    }
    toast.error(
      waiting === 1
        ? "1 change hasn't synced yet"
        : `${waiting} changes haven't synced yet`,
      {
        description:
          "They sync once you're back online. Signing out now discards them.",
        action: { label: "Sign out anyway", onClick: signOut },
      }
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            aria-label="More"
            className={CAPSULE_BUTTON}
            size="icon"
            title="More"
            variant="ghost"
          />
        }
      >
        <EllipsisIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {view ? (
          <div className="sm:hidden">
            <ViewOptions />
            <DropdownMenuSeparator />
          </div>
        ) : null}
        <DropdownMenuItem disabled={offline} onClick={() => setImporting(true)}>
          <UploadIcon />
          Import bookmarks…
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportLibrary}>
          <DownloadIcon />
          Export bookmarks
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate({ to: "/health" })}>
          <HeartPulseIcon />
          Library health
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate({ to: "/settings" })}>
          <SettingsIcon />
          Settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={confirmSignOut}>
          <LogOutIcon />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
      <ImportDialog onOpenChange={setImporting} open={importing} />
    </DropdownMenu>
  );
}
