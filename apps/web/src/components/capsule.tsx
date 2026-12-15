import { cn } from "cn";
import type { ReactNode } from "react";

// A button inside a Capsule: round, with no background until hovered.
export const CAPSULE_BUTTON =
  "rounded-full hover:bg-unemphasized aria-expanded:bg-unemphasized dark:hover:bg-unemphasized";

// Tahoe's frosted pill that groups toolbar buttons.
export function Capsule({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn("glass flex items-center rounded-full p-0.5", className)}
    >
      {children}
    </div>
  );
}
