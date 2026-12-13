import {
  ArrowDownWideNarrowIcon,
  LayoutGridIcon,
  ListIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { type Layout, setViewPrefs, useViewPrefs } from "@/lib/view-prefs";
import type { SortOrder } from "@/lib/views";

// Wide screens get Icons/List and Sort in the toolbar; on phones they sit in
// the toolbar's ⋯ menu (ViewOptions).
export function ViewMenu() {
  const { layout } = useViewPrefs();
  return (
    <div className="hidden items-center gap-1 sm:flex">
      <fieldset
        aria-label="View"
        className="bg-muted/60 flex items-center rounded-lg p-0.5"
      >
        <LayoutButton current={layout} label="Icons" value="grid">
          <LayoutGridIcon />
        </LayoutButton>
        <LayoutButton current={layout} label="List" value="list">
          <ListIcon />
        </LayoutButton>
      </fieldset>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              aria-label="Sort"
              size="icon"
              title="Sort"
              variant="ghost"
            />
          }
        >
          <ArrowDownWideNarrowIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <SortOptions />
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function LayoutButton({
  children,
  current,
  label,
  value,
}: {
  children: ReactNode;
  current: Layout;
  label: string;
  value: Layout;
}) {
  return (
    <Button
      aria-label={label}
      aria-pressed={current === value}
      className="aria-pressed:bg-background dark:aria-pressed:bg-input h-7 w-9 rounded-md aria-pressed:shadow-sm"
      onClick={() => setViewPrefs({ layout: value })}
      size="icon-sm"
      title={label}
      variant="ghost"
    >
      {children}
    </Button>
  );
}

export function ViewOptions() {
  const { layout } = useViewPrefs();
  return (
    <>
      <DropdownMenuGroup>
        <DropdownMenuLabel>Show as</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          onValueChange={(value) => setViewPrefs({ layout: value as Layout })}
          value={layout}
        >
          <DropdownMenuRadioItem value="grid">
            <LayoutGridIcon />
            Icons
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="list">
            <ListIcon />
            List
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <SortOptions />
    </>
  );
}

function SortOptions() {
  const { sort } = useViewPrefs();
  return (
    <DropdownMenuGroup>
      <DropdownMenuLabel>Sort bookmarks by</DropdownMenuLabel>
      <DropdownMenuRadioGroup
        onValueChange={(value) => setViewPrefs({ sort: value as SortOrder })}
        value={sort}
      >
        <DropdownMenuRadioItem value="saved">Date saved</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuGroup>
  );
}
