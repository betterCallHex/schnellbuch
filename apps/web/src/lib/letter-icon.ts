import { displayHost } from "@/lib/views";

const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;
const HUES = 12;
const DEGREES_PER_HUE = 360 / HUES;

export function letterIcon({ title, url }: { title: string; url: string }) {
  const host = displayHost(url);
  const letter = `${title}${host}`.match(LETTER_OR_DIGIT)?.[0] ?? "";
  return {
    letter: letter.toUpperCase(),
    color: `oklch(0.52 0.13 ${hueOf(host)})`,
  };
}

function hueOf(host: string) {
  const sum = Array.from(host).reduce(
    (total, character) => (total * 31 + (character.codePointAt(0) ?? 0)) % 9973,
    0
  );
  return (sum % HUES) * DEGREES_PER_HUE;
}
