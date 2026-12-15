import {
  ArrowDownWideNarrowIcon,
  Columns3Icon,
  GalleryHorizontalEndIcon,
  LayoutGridIcon,
  ListIcon,
  type LucideIcon,
} from "lucide-react";
import { CAPSULE_BUTTON, Capsule } from "@/components/capsule";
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

const LAYOUTS: { value: Layout; label: string; Icon: LucideIcon }[] = [
  { value: "grid", label: "Icons", Icon: LayoutGridIcon },
  { value: "list", label: "List", Icon: ListIcon },
  { value: "columns", label: "Columns", Icon: Columns3Icon },
  { value: "gallery", label: "Gallery", Icon: GalleryHorizontalEndIcon },
];

// Wide screens get the views and Sort in the toolbar; on phones they sit in
// the toolbar's ⋯ menu (ViewOptions).
export function ViewMenu() {
  const { layout } = useViewPrefs();
  return (
    <div className="hidden items-center gap-2 sm:flex">
      <Capsule>
        <fieldset aria-label="View" className="flex items-center">
          {LAYOUTS.map(({ value, label, Icon }) => (
            <Button
              aria-label={label}
              aria-pressed={layout === value}
              className="hover:bg-unemphasized aria-pressed:bg-unemphasized dark:hover:bg-unemphasized h-8 w-9 rounded-full"
              key={value}
              onClick={() => setViewPrefs({ layout: value })}
              size="icon-sm"
              title={label}
              variant="ghost"
            >
              <Icon />
            </Button>
          ))}
        </fieldset>
      </Capsule>
      <Capsule>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                aria-label="Sort"
                className={CAPSULE_BUTTON}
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
      </Capsule>
    </div>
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
          {LAYOUTS.map(({ value, label, Icon }) => (
            <DropdownMenuRadioItem key={value} value={value}>
              <Icon />
              {label}
            </DropdownMenuRadioItem>
          ))}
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
