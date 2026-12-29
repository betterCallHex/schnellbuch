import { decodeEntities, readAttributes } from "./html";
import { iconAddress } from "./icon";

const TITLE = /<title[^>]*>(?<title>[^<]*)<\/title>/iu;
const TAG = /<(?<name>meta|link)\b(?:[^>"']|"[^"]*"|'[^']*')*>/giu;
const WHITESPACE_RUN = /\s+/gu;
const DARK_MODE_ONLY = /prefers-color-scheme:\s*dark/iu;

export interface PageMetadata {
  faviconUrl: string;
  title?: string;
}

export function parsePageMetadata(html: string, pageUrl: string): PageMetadata {
  const tags = [...html.matchAll(TAG)].map((match) => ({
    name: match.groups?.name?.toLowerCase(),
    attributes: readAttributes(match[0]),
  }));
  const openGraphTitle = tags.find(
    (tag) => tag.name === "meta" && tag.attributes.property === "og:title"
  )?.attributes.content;
  const [declaredIcon] = tags.flatMap(({ name, attributes }) =>
    name === "link" &&
    isIconRel(attributes.rel) &&
    !DARK_MODE_ONLY.test(attributes.media ?? "")
      ? (iconAddress(attributes.href, pageUrl) ?? [])
      : []
  );
  const rawTitle = html.match(TITLE)?.groups?.title ?? openGraphTitle ?? "";
  const title = decodeEntities(rawTitle.replace(WHITESPACE_RUN, " ")).trim();
  return {
    title: title || undefined,
    faviconUrl: declaredIcon ?? defaultFaviconUrl(pageUrl),
  };
}

export function defaultFaviconUrl(pageUrl: string) {
  return new URL("/favicon.ico", pageUrl).href;
}

function isIconRel(rel: string | undefined) {
  return rel?.toLowerCase().split(WHITESPACE_RUN).includes("icon") ?? false;
}
