import { cn } from "cn";
import { useState } from "react";
import { letterIcon } from "@/lib/letter-icon";
import type { BookmarkEntry } from "@/lib/library";

export function Favicon({
  bookmark,
  className,
}: {
  bookmark: Pick<BookmarkEntry, "faviconUrl" | "title" | "url">;
  className?: string;
}) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const [loadedUrl, setLoadedUrl] = useState<string>();
  const { faviconUrl } = bookmark;
  if (!faviconUrl || faviconUrl === failedUrl) {
    return <LetterIcon bookmark={bookmark} className={className} />;
  }
  return (
    // biome-ignore lint/a11y/noNoninteractiveElementInteractions: onError swaps a broken icon for the fallback, it is not a user interaction
    <img
      alt=""
      className={cn(
        "size-4 shrink-0 rounded-sm scheme-light dark:p-px",
        faviconUrl === loadedUrl && "dark:bg-white",
        className
      )}
      height={32}
      onError={() => setFailedUrl(faviconUrl)}
      onLoad={() => setLoadedUrl(faviconUrl)}
      referrerPolicy="no-referrer"
      src={faviconUrl}
      width={32}
    />
  );
}

function LetterIcon({
  bookmark,
  className,
}: {
  bookmark: Pick<BookmarkEntry, "title" | "url">;
  className?: string;
}) {
  const { letter, color } = letterIcon(bookmark);
  return (
    <svg
      aria-hidden
      className={cn("size-4 shrink-0 rounded-sm", className)}
      viewBox="0 0 32 32"
    >
      <rect fill={color} height="32" width="32" />
      <text
        dominantBaseline="central"
        fill="white"
        fontSize="20"
        fontWeight="600"
        textAnchor="middle"
        x="16"
        y="16"
      >
        {letter}
      </text>
    </svg>
  );
}
